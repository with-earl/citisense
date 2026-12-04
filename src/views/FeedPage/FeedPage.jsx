import { useEffect, useRef, useCallback, useState } from 'react';
import { useRouter } from 'next/navigation';
import { IconDiscuss } from '@/components/ui/icons.js';
import PostPromptCard from '../../components/PostPromptCard/PostPromptCard.jsx';
import PostPromptCardSkeleton from '../../components/PostPromptCard/PostPromptCardSkeleton.jsx';
import FeedCard from '../../components/FeedCard/FeedCard.jsx';
import FeedCardSkeleton from '../../components/FeedCard/FeedCardSkeleton.jsx';
import Button from '../../components/ui/Button.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import ErrorState from '../../components/ui/ErrorState.jsx';
import SegmentedControl from '../../components/ui/SegmentedControl.jsx';
import { useApp } from '@core/context/AppContext.jsx';
import { useFeed } from '@core/hooks/useFeed.js';
import { useAuth } from '@core/context/AuthContext.jsx';
import { useProfile } from '@core/hooks/useProfile.js';
import { routes } from '@core/lib/navigation/routes.js';
import { OUTSIDE_URDANETA } from '@/constants/index.js';
import styles from './FeedPage.module.css';

const TAB_ROUTES = {
  forYou: routes.homeForYou,
  following: routes.homeFollowing,
  barangay: routes.homeBarangay,
};
const GUEST_BANNER_KEY = 'citisense:guest-banner-dismissed';

function readFlag(key) {
  try { return localStorage.getItem(key) === '1'; } catch { return false; }
}

export default function FeedPage({ feedTab = 'forYou', onReady }) {
  const router = useRouter();
  const { isAuthenticated, openModal, session } = useAuth();
  const { profile } = useProfile(session?.user?.id);
  const { posts, loading, loadingMore, error, hasMore, loadMore, refresh } = useFeed({
    tab: feedTab,
    currentUserId: session?.user?.id,
    currentBarangay: profile?.barangay,
  });
  const { openWrite } = useApp() ?? {};
  // Start hidden so the server render and first client render match.
  const [bannerDismissed, setBannerDismissed] = useState(true);
  useEffect(() => { setBannerDismissed(readFlag(GUEST_BANNER_KEY)); }, []);

  // Auto-load near the end; after a failure, wait for the Load more button.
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

  const barangay = profile?.barangay || session?.user?.user_metadata?.barangay;
  const tabs = isAuthenticated
    ? [
      { value: 'forYou', label: 'For you' },
      { value: 'following', label: 'Following' },
      ...(barangay && barangay !== OUTSIDE_URDANETA ? [{ value: 'barangay', label: 'Your barangay' }] : []),
    ]
    : [];

  function changeTab(next) {
    if (next === feedTab) return;
    window.dispatchEvent(new CustomEvent('citicontrol:trigger-loader'));
    router.push(TAB_ROUTES[next]);
  }

  function dismissBanner() {
    setBannerDismissed(true);
    try { localStorage.setItem(GUEST_BANNER_KEY, '1'); } catch { /* private mode: hide for this visit only */ }
  }

  const visiblePosts = isAuthenticated ? posts : posts.slice(0, 5);
  const showGuestLimit = !isAuthenticated && posts.length > 5;
  const failedFirstLoad = error && posts.length === 0;
  const failedLoadMore = error && posts.length > 0;
  const username =
    profile?.username ||
    session?.user?.user_metadata?.username ||
    'citizen';
  const avatarBg =
    profile?.avatar ||
    session?.user?.user_metadata?.avatar ||
    '/avatars/avatar_1.png';
  const avatarIsImage = typeof avatarBg === 'string' && avatarBg.startsWith('/avatars/');
  const avatarInitials = username.slice(0, 1).toUpperCase();

  return (
    <div className={styles.page}>
      <h1 className="visually-hidden">Feed</h1>

      {tabs.length > 1 ? (
        <div className={styles.tabsBar}>
          <SegmentedControl label="Feed" items={tabs} value={feedTab} onChange={changeTab} />
        </div>
      ) : null}

      {!isAuthenticated && !bannerDismissed ? (
        <section className={styles.guestBanner} aria-label="Welcome">
          <p>
            See what Urdaneta is raising.{' '}
            <span className={styles.guestBannerSub}>Sign up to raise and track your own.</span>
          </p>
          <div className={styles.guestActions}>
            <Button variant="primary" onClick={() => openModal('create')}>Sign up</Button>
            <Button variant="secondary" onClick={() => openModal('login')}>Log in</Button>
            <Button variant="ghost" onClick={dismissBanner}>Not now</Button>
          </div>
        </section>
      ) : null}

      {loading && posts.length === 0 && (
        <>
          {isAuthenticated && feedTab === 'forYou' && <PostPromptCardSkeleton />}
          <FeedCardSkeleton />
        </>
      )}

      {(posts.length > 0 || !loading) && (
        <>
          {isAuthenticated && feedTab === 'forYou' && (
            <PostPromptCard
              avatarBg={avatarBg}
              avatarInitials={avatarInitials}
              avatarIsImage={avatarIsImage}
              onWrite={openWrite}
            />
          )}

          {!error && posts.length === 0 && (
            <EmptyState
              icon={IconDiscuss}
              title={feedTab === 'following' ? 'Nothing from people you follow yet' : 'No posts yet'}
              message={feedTab === 'following'
                ? 'Follow people from their profile to see their posts here.'
                : "Be the first to share what's happening in Urdaneta."}
              action={isAuthenticated ? <Button variant="primary" onClick={() => openWrite?.()}>Write a post</Button> : null}
            />
          )}

          {failedFirstLoad && (
            <ErrorState title="Couldn't load the feed." onRetry={refresh} />
          )}

          {visiblePosts.map((post, index) => (
            <FeedCard
              key={post.id}
              post={post}
              ref={index === visiblePosts.length - 10 ? triggerRef : undefined}
            />
          ))}

          {loadingMore && <FeedCardSkeleton />}

          {isAuthenticated && failedLoadMore && !loadingMore && (
            <div className={styles.feedEnd} role="alert">
              <p>Couldn't load more posts.</p>
              <Button variant="secondary" onClick={loadMore}>Load more</Button>
            </div>
          )}

          {isAuthenticated && !error && !loading && !loadingMore && !hasMore && posts.length > 0 && (
            <div className={styles.feedEnd}>
              <p>You're all caught up.</p>
              <Button variant="link" onClick={() => router.push(routes.explore)}>Explore topics</Button>
            </div>
          )}

          {showGuestLimit && (
            <section className={styles.guestLimit} aria-label="Join CitiSense">
              <div>
                <p className={styles.guestTitle}>Join CitiSense</p>
                <p className={styles.guestSub}>Raise reports, track updates and join discussions for a better Urdaneta.</p>
              </div>
              <div className={styles.guestActions}>
                <Button variant="primary" onClick={() => openModal('create')}>Sign up</Button>
                <Button variant="secondary" onClick={() => openModal('login')}>Log in</Button>
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
