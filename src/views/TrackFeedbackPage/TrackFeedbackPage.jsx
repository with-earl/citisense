import { useState, useCallback, useRef, useEffect } from 'react';
import { IconTrack } from '@/components/ui/icons.js';
import { useAuth } from '@core/context/AuthContext.jsx';
import { useProfile } from '@core/hooks/useProfile.js';
import { useFeed } from '@core/hooks/useFeed.js';
import { useApp } from '@core/context/AppContext.jsx';
import FeedCard from '../../components/FeedCard/FeedCard.jsx';
import FeedCardSkeleton from '../../components/FeedCard/FeedCardSkeleton.jsx';
import Button from '../../components/ui/Button.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import ErrorState from '../../components/ui/ErrorState.jsx';
import SegmentedControl from '../../components/ui/SegmentedControl.jsx';
import { getStatusMeta } from '../../components/ui/StatusTrack.jsx';
import styles from './TrackFeedbackPage.module.css';

// Status filters in the order a post moves through them (design-audit §11.3).
const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'under_review', label: 'Under review' },
  { value: 'verified', label: 'Verified' },
  { value: 'in_progress', label: 'In progress' },
  { value: 'on_hold', label: 'On hold' },
  { value: 'resolved', label: 'Resolved' },
  { value: 'dismissed', label: 'Dismissed' },
];

export default function TrackFeedbackPage({ onReady }) {
  const { session } = useAuth();
  const { profile } = useProfile(session?.user?.id);
  const { openWrite } = useApp() ?? {};
  const [activeStatus, setActiveStatus] = useState('all');

  // All of the user's posts, filtered here (avoids a status enum mismatch in the query).
  const { posts, loading, loadingMore, hasMore, loadMore, error, refresh } = useFeed({
    tab: 'activity',
    currentUserId: session?.user?.id,
    currentBarangay: profile?.barangay,
  });

  const counts = posts.reduce((acc, post) => {
    const key = getStatusMeta(post.status).key;
    acc[key] = (acc[key] ?? 0) + 1;
    return acc;
  }, { all: posts.length });
  const filteredPosts = activeStatus === 'all'
    ? posts
    : posts.filter((post) => getStatusMeta(post.status).key === activeStatus);
  const activeLabel = FILTERS.find((item) => item.value === activeStatus)?.label.toLowerCase();

  const observer = useRef();
  const triggerRef = useCallback(node => {
    if (loading || loadingMore || error) return;
    if (observer.current) observer.current.disconnect();
    observer.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasMore) {
        loadMore();
      }
    });
    if (node) observer.current.observe(node);
  }, [loading, loadingMore, error, hasMore, loadMore]);

  useEffect(() => {
    if (!loading) onReady?.();
  }, [loading, onReady]);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1>Track</h1>
        <p>Follow your posts from review to resolution.</p>
      </header>

      <div className={styles.filterBar}>
        <SegmentedControl
          label="Status"
          items={FILTERS.map((item) => ({ ...item, count: loading ? null : counts[item.value] ?? 0 }))}
          value={activeStatus}
          onChange={setActiveStatus}
        />
      </div>

      {loading && posts.length === 0 && (
        <>
          <FeedCardSkeleton />
          <FeedCardSkeleton />
        </>
      )}

      {!loading && error && posts.length === 0 && (
        <ErrorState title="Couldn't load your posts." onRetry={refresh} />
      )}

      {!loading && !error && filteredPosts.length === 0 && (
        posts.length === 0 ? (
          <EmptyState
            icon={IconTrack}
            title="Nothing to track yet"
            message="Posts you write show up here, so you can follow each one to Resolved."
            action={<Button variant="primary" onClick={() => openWrite?.()}>Write a post</Button>}
          />
        ) : (
          <EmptyState
            icon={IconTrack}
            title={`No posts ${activeLabel}`}
            message="Choose another status to see the rest."
          />
        )
      )}

      {filteredPosts.map((post, index) => (
        <FeedCard
          key={post.id}
          post={post}
          ref={index === filteredPosts.length - 5 ? triggerRef : undefined}
        />
      ))}

      {loadingMore && <FeedCardSkeleton />}

      {error && posts.length > 0 && !loadingMore && (
        <div className={styles.loadMore} role="alert">
          <p>Couldn't load more posts.</p>
          <Button variant="secondary" onClick={loadMore}>Load more</Button>
        </div>
      )}
    </div>
  );
}
