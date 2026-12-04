import { useCallback, useState, useEffect } from 'react';
import { attachTopLevelDiscussionCounts, fetchTopLevelDiscussionCountMap } from '@core/services/discussionState.js';
import { supabase } from '@core/lib/supabase.js';
import { withTimeout } from '@core/utils/withTimeout.js';
import { attachReportedByMe, fetchUserReportedPostIds } from '@core/services/reportState.js';
import { mapPosts } from '@core/utils/postMapper.js';
import { searchDemoPosts } from '@core/services/demoPosts.js';

export function useSearch(query) {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState(null);
  const [retryKey, setRetryKey] = useState(0);
  const retry = useCallback(() => setRetryKey((key) => key + 1), []);

  useEffect(() => {
    if (!query?.trim()) { setResults([]); return; }
    if (!supabase) {
      setResults(mapPosts(searchDemoPosts(query)));
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    async function run() {
      const { data, error: err } = await supabase
        .from('feedbacks')
        .select(`
        id, user_id, caption, type, status, service,
        location:incident_location, feedback_no, raises_count, discuss_count,
        reacts_count, created_at, image_url, image_urls,
        final_mood, mood_confidence, mood_source, reaction_breakdown,
        predicted_mood, predicted_mood_confidence, predicted_mood_breakdown, prediction_model_version,
        profiles ( username, avatar )
      `)
        .ilike('caption', `%${query}%`)
        .order('created_at', { ascending: false });

      if (err) {
        const local = searchDemoPosts(query);
        if (local.length > 0) return mapPosts(local);
        throw err;
      }

      const postIds = (data ?? []).map((row) => row?.id).filter(Boolean);
      const [reportedIds, discussionCountMap] = await Promise.all([
        fetchUserReportedPostIds(postIds),
        fetchTopLevelDiscussionCountMap(postIds),
      ]);
      const mapped = mapPosts(attachTopLevelDiscussionCounts(attachReportedByMe(data ?? [], reportedIds), discussionCountMap));
      if (mapped.length === 0) {
        const local = searchDemoPosts(query);
        if (local.length > 0) return mapPosts(local);
      }
      return mapped;
    }

    withTimeout(run(), 10000, 'Search took too long.')
      .then((next) => { if (!cancelled) setResults(next); })
      .catch((err) => { if (!cancelled) setError(err); })
      .finally(() => { if (!cancelled) setLoading(false); });

    return () => { cancelled = true; };
  }, [query, retryKey]);

  return { results, loading, error, retry };
}

