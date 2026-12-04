import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@core/lib/supabase.js';
import { withTimeout } from '@core/utils/withTimeout.js';
import { attachTopLevelDiscussionCounts, fetchTopLevelDiscussionCountMap } from '@core/services/discussionState.js';
import { mapPosts } from '@core/utils/postMapper.js';
import { buildReactionSummaryMap } from '@core/utils/mood.js';
import { listDemoPosts } from '@core/services/demoPosts.js';
import { isMockData } from '@core/lib/demoMode.js';
import { getMockData } from '@/data/mock/urdaneta.js';
import { demoFlag } from '@core/lib/demoMode.js';
import { attachReportedByMe, fetchUserReportedPostIds } from '@core/services/reportState.js';

const POST_SELECT = '*';
const PAGE_SIZE = 20;

function uniqueIds(rows) {
  return [...new Set(
    rows
      .map(row => row?.user_id ?? row?.author_id)
      .filter(Boolean)
  )];
}

function chunkItems(items, size = 200) {
  const chunks = [];
  for (let index = 0; index < items.length; index += size) {
    chunks.push(items.slice(index, index + size));
  }
  return chunks;
}

async function fetchAuthorMap(userIds) {
  if (userIds.length === 0) return new Map();

  const profileResult = await supabase
    .from('profiles')
    .select('id, username, avatar')
    .in('id', userIds);

  if (!profileResult.error) {
    return new Map((profileResult.data ?? []).map(profile => [profile.id, profile]));
  }

  const usersResult = await supabase
    .from('users')
    .select('id, username, avatar_url')
    .in('id', userIds);

  if (usersResult.error) return new Map();

  return new Map((usersResult.data ?? []).map(user => [
    user.id,
    {
      username: user.username,
      avatar: user.avatar_url ?? null,
    },
  ]));
}

async function fetchFollowingIds(currentUserId) {
  if (!currentUserId) return [];

  const { data, error } = await supabase
    .from('follows')
    .select('following_id')
    .eq('follower_id', currentUserId);

  if (error) {
    console.error('Error fetching following IDs:', error);
    return [];
  }
  return (data ?? []).map(row => row.following_id).filter(Boolean);
}



async function fetchUserRaises(currentUserId, postIds) {
  if (!currentUserId || postIds.length === 0) return new Set();
  
  const { data, error } = await supabase
    .from('raises')
    .select('post_id')
    .eq('user_id', currentUserId)
    .in('post_id', postIds);

  if (error) {
    console.error('Error fetching user raises:', error);
    return new Set();
  }
  return new Set((data ?? []).map(row => row.post_id));
}

async function fetchRaiseCounts(postIds) {
  if (postIds.length === 0) return new Map();

  const { data, error } = await supabase
    .from('raises')
    .select('post_id')
    .in('post_id', postIds);

  if (error) {
    console.error('Error fetching raise counts:', error);
    return new Map();
  }

  const counts = new Map();
  (data ?? []).forEach(row => {
    if (!row?.post_id) return;
    counts.set(row.post_id, (counts.get(row.post_id) ?? 0) + 1);
  });
  return counts;
}

async function fetchUserReactions(userId, postIds) {
  if (!supabase || !userId || postIds.length === 0) return new Map();

  const { data } = await supabase
    .from('reactions')
    .select('post_id, emoji')
    .eq('user_id', userId)
    .in('post_id', postIds);
  
  const map = new Map();
  (data ?? []).forEach(row => map.set(row.post_id, row.emoji));
  return map;
}

async function fetchReactionSummaryMap(postIds) {
  if (!supabase || postIds.length === 0) return new Map();

  const rows = [];
  await Promise.all(
    chunkItems(postIds).map(async (chunk) => {
      const { data, error } = await supabase
        .from('reactions')
        .select('post_id, emoji, created_at')
        .in('post_id', chunk);

      if (error) {
        console.error('Error fetching reaction summaries:', error);
        return;
      }

      rows.push(...(data ?? []));
    }),
  );

  return buildReactionSummaryMap(rows);
}

async function hydrateRows(rows, currentUserId) {
  if (rows.length === 0) return [];
  const postIds = rows.map(r => r.id).filter(Boolean);
  const userIds = [...new Set(rows.map(row => row.user_id ?? row.author_id).filter(Boolean))];

  // Fetch all metadata in parallel for better performance
  const [authorMap, raisedIds, followingIds, reactionMap, raiseCounts, reactionSummaryMap, reportedIds, discussionCountMap] = await Promise.all([
    fetchAuthorMap(userIds),
    fetchUserRaises(currentUserId, postIds),
    (async () => {
      if (!currentUserId) return new Set();
      const ids = await fetchFollowingIds(currentUserId);
      return new Set(ids);
    })(),
    fetchUserReactions(currentUserId, postIds),
    fetchRaiseCounts(postIds),
    fetchReactionSummaryMap(postIds),
    fetchUserReportedPostIds(postIds, currentUserId),
    fetchTopLevelDiscussionCountMap(postIds),
  ]);

  return attachTopLevelDiscussionCounts(attachReportedByMe(rows, reportedIds), discussionCountMap).map(row => {
    const userId = row.user_id ?? row.author_id;
    const reactionSummary = reactionSummaryMap.get(row.id) ?? null;
    return {
      ...row,
      profiles: row.profiles ?? authorMap.get(userId) ?? null,
      raises_count: raiseCounts.has(row.id) ? raiseCounts.get(row.id) : (row.raises_count ?? 0),
      reacts_count: reactionSummary?.total ?? row.reacts_count ?? 0,
      reaction_breakdown: reactionSummary?.breakdown ?? row.reaction_breakdown ?? null,
      final_mood: row.final_mood ?? reactionSummary?.mood ?? null,
      mood_confidence: row.mood_confidence ?? reactionSummary?.confidence ?? 0,
      mood_source: row.mood_source ?? reactionSummary?.source ?? 'none',
      reactionSummary,
      raisedByMe: raisedIds.has(row.id),
      followedByMe: followingIds.has(userId),
      myReaction: reactionMap.get(row.id) || null
    };
  });
}

function filterMockFeed(rows, { tab, status, userId, currentUserId, currentBarangay }) {
  let out = rows;
  if (userId) out = out.filter((row) => row.user_id === userId);
  else if (tab === 'activity') out = out.filter((row) => row.user_id === currentUserId);
  else if (tab === 'following') {
    let follows = [];
    try { follows = JSON.parse(localStorage.getItem('citisense_demo_follows') || '[]'); } catch { /* none */ }
    const ids = new Set([...getMockData().following, ...follows]);
    out = out.filter((row) => ids.has(row.user_id));
  } else if (tab === 'barangay' || tab === 'neighbor') {
    out = out.filter((row) => row.barangay === currentBarangay);
  }
  if (status) out = out.filter((row) => mapPosts([row])[0].status === status);
  return out;
}

export function useFeed({ status, userId, tab = 'forYou', currentUserId, currentBarangay } = {}) {
  const [posts,       setPosts]       = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error,       setError]       = useState(null);
  const [hasMore,     setHasMore]     = useState(true);
  const [page,        setPage]        = useState(0);

  const fetchPosts = useCallback(async (pageNum, isInitial = false) => {
    if (!supabase && demoFlag('data')) {
      // The mock dataset answers each tab like the real query; test fixtures show everything.
      const rows = isMockData()
        ? filterMockFeed(listDemoPosts(), { tab, status, userId, currentUserId, currentBarangay })
        : listDemoPosts();
      setPosts(mapPosts(rows));
      setLoading(false);
      setLoadingMore(false);
      setHasMore(false);
      return;
    }
    if (!supabase) {
      setError(new Error('The feed service is not configured.'));
      setLoading(false);
      setLoadingMore(false);
      setHasMore(false);
      return;
    }
    
    if (isInitial) setLoading(true);
    else setLoadingMore(true);

    // Guard: If we're on a tab that requires a user context but don't have it yet, skip
    if (!userId && !currentUserId && (tab === 'activity' || tab === 'following' || tab === 'neighbor' || tab === 'barangay')) {
      setPosts([]);
      setLoading(false);
      setLoadingMore(false);
      setHasMore(false);
      return;
    }

    try {

      let scopedUserIds = null;
      let effectiveUserId = userId;

      if (!effectiveUserId && tab === 'activity') {
        effectiveUserId = currentUserId;
      }

      if (!effectiveUserId && tab === 'following') {
        scopedUserIds = await fetchFollowingIds(currentUserId);
      }

      if (!effectiveUserId && (tab === 'neighbor' || tab === 'barangay')) {
        // Handled by direct column filter below
      }

      if (scopedUserIds && scopedUserIds.length === 0) {
        setPosts([]);
        setLoading(false);
        setLoadingMore(false);
        setHasMore(false);
        return;
      }

      const from = pageNum * PAGE_SIZE;
      const to = from + PAGE_SIZE - 1;

      let query = supabase
        .from('feedbacks')
        .select(POST_SELECT)
        .order('created_at', { ascending: false })
        .range(from, to);

      if (status) query = query.eq('status', status);
      if (effectiveUserId) query = query.eq('user_id', effectiveUserId);
      if (scopedUserIds) query = query.in('user_id', scopedUserIds);
      if (!effectiveUserId && (tab === 'neighbor' || tab === 'barangay') && currentBarangay) {
        query = query.eq('barangay', currentBarangay);
      }

      const { data, error: err } = await withTimeout(query);

      if (err) throw err;

      const hydrated = await withTimeout(hydrateRows(data ?? [], currentUserId));
      const mapped = mapPosts(hydrated);

      if (isInitial) setPosts(mapped);
      else setPosts(prev => [...prev, ...mapped]);

      setHasMore(data.length === PAGE_SIZE);
      setError(null);
      return true;
    } catch (err) {
      setError(err);
      return false;
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [currentBarangay, currentUserId, status, tab, userId]);

  useEffect(() => {
    setLoading(true);
    setPosts([]);
    setPage(0);
    setHasMore(true);
    fetchPosts(0, true);
  }, [fetchPosts]);

  const loadMore = useCallback(() => {
    if (!loading && !loadingMore && hasMore) {
      // Advance only on success, so retrying after a failure asks for the same page.
      const nextPage = page + 1;
      fetchPosts(nextPage).then((ok) => { if (ok) setPage(nextPage); });
    }
  }, [fetchPosts, hasMore, loading, loadingMore, page]);

  const refresh = useCallback(() => {
    setPage(0);
    setHasMore(true);
    fetchPosts(0, true);
  }, [fetchPosts]);

  return { posts, loading, loadingMore, error, hasMore, loadMore, refresh };
}

// One post by id, for direct links (post page, status timeline).
// Looking it up in the first feed page broke links to older posts.
export function usePost(postId, currentUserId) {
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const refresh = useCallback(() => setReloadKey((key) => key + 1), []);

  useEffect(() => {
    let cancelled = false;
    const id = String(postId ?? '');
    setLoading(true);
    setError(null);

    async function load() {
      if (!id) return null;
      if (id.startsWith('demo-')) {
        const row = listDemoPosts().find((item) => String(item.id) === id);
        return row ? mapPosts([row])[0] : null;
      }
      if (!supabase) throw new Error('The feed service is not configured.');
      const { data, error: err } = await withTimeout(
        supabase.from('feedbacks').select(POST_SELECT).eq('id', id).maybeSingle(),
      );
      if (err) throw err;
      if (!data) return null;
      const [hydrated] = await withTimeout(hydrateRows([data], currentUserId));
      return mapPosts([hydrated])[0] ?? null;
    }

    load()
      .then((next) => { if (!cancelled) setPost(next); })
      .catch((err) => { if (!cancelled) { setPost(null); setError(err); } })
      .finally(() => { if (!cancelled) setLoading(false); });

    return () => { cancelled = true; };
  }, [postId, currentUserId, reloadKey]);

  return { post, loading, error, refresh };
}
