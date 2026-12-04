import { useEffect, useState } from 'react';
import { useRouter, useSearchParams, useParams } from 'next/navigation';
import { IconBack, IconBlock, IconFollow, IconSettings, IconTimeline } from '@/components/ui/icons.js';
import FeedCard from '../../components/FeedCard/FeedCard.jsx';
import FeedCardSkeleton from '../../components/FeedCard/FeedCardSkeleton.jsx';
import PostPromptCard from '../../components/PostPromptCard/PostPromptCard.jsx';
import PostPromptCardSkeleton from '../../components/PostPromptCard/PostPromptCardSkeleton.jsx';
import Avatar from '../../components/ui/Avatar.jsx';
import Button from '../../components/ui/Button.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import ErrorState from '../../components/ui/ErrorState.jsx';
import SegmentedControl from '../../components/ui/SegmentedControl.jsx';
import DraftsPage from '../DraftsPage/DraftsPage.jsx';
import SavedPage from '../SavedPage/SavedPage.jsx';
import ActivityLogPage from '../ActivityLogPage/ActivityLogPage.jsx';
import EditProfilePage from '../EditProfilePage/EditProfilePage.jsx';
import SettingsPage from '../SettingsPage/SettingsPage.jsx';
import { useApp } from '@core/context/AppContext.jsx';
import { useAuth } from '@core/context/AuthContext.jsx';
import { useFeed } from '@core/hooks/useFeed.js';
import { useProfile } from '@core/hooks/useProfile.js';
import { supabase } from '@core/lib/supabase.js';
import { followUser, unfollowUser } from '@core/services/posts.js';
import styles from './ProfilePage.module.css';

// Own profile sections (design-audit §11.3); Settings and Edit profile open as their own pages.
const PROFILE_TABS = [
  { value: 'timeline', label: 'Posts' },
  { value: 'saved', label: 'Saved' },
  { value: 'drafts', label: 'Drafts' },
  { value: 'activity-log', label: 'Activity' },
];
const OWN_ROUTES = [...PROFILE_TABS.map((tab) => tab.value), 'settings', 'edit'];

export default function ProfilePage({ setPage, tab: propTab }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const params = useParams();
  const { session, requireAuth } = useAuth();
  const { openWrite } = useApp() ?? {};

  // Contextual identification
  const urlUsername = params?.username ? String(params.username).replace(/^@/, '').toLowerCase() : null;
  const isOwnProfile = !urlUsername || urlUsername === session?.user?.user_metadata?.username?.toLowerCase();

  // Fetching data
  const { profile, loading: profileLoading, error: profileError } = useProfile(
    isOwnProfile ? session?.user?.id : null,
    !isOwnProfile ? { username: urlUsername } : {}
  );

  const { posts, loading: postsLoading, error: postsError, refresh } = useFeed({ 
    tab: 'activity',
    userId: isOwnProfile ? null : profile?.id, // Hook uses session.user.id if userId is null
    currentUserId: session?.user?.id,
    currentBarangay: profile?.barangay
  });

  // Visitor State
  const [following, setFollowing] = useState(false);
  const [isBlocked, setIsBlocked] = useState(false);

  useEffect(() => {
    let mounted = true;
    if (isOwnProfile || !supabase || !profile?.id || !session?.user?.id) return;

    supabase
      .from('follows')
      .select('follower_id')
      .eq('follower_id', session.user.id)
      .eq('following_id', profile.id)
      .maybeSingle()
      .then(({ data }) => {
        if (mounted) setFollowing(!!data);
      });

    return () => { mounted = false; };
  }, [isOwnProfile, profile?.id, session?.user?.id]);

  // Derived Values
  const username = profile?.username || 'citizen';
  const avatarBg = profile?.avatar || '/avatars/avatar_1.png';
  const avatarIsImage = typeof avatarBg === 'string' && avatarBg.startsWith('/avatars/');
  const avatarInitials = username.slice(0, 1).toUpperCase();

  const requestedTab = propTab || searchParams.get('tab') || 'timeline';
  const validTab = isOwnProfile && OWN_ROUTES.includes(requestedTab) ? requestedTab : 'timeline';
  const [activeTab, setActiveTab] = useState(validTab);

  useEffect(() => {
    setActiveTab(validTab);
  }, [validTab]);

  function switchTab(tab) {
    if (!isOwnProfile && tab !== 'timeline') return;
    
    // If clicking the same tab, trigger a refresh for dynamic views
    if (tab === activeTab) {
      if (tab === 'timeline') refresh();
      return;
    }

    setActiveTab(tab);
    const basePath = isOwnProfile ? '/profile' : `/profile/${username}`;
    const path = tab === 'timeline' ? basePath : `${basePath}/${tab}`;
    router.push(path, { scroll: false });
  }

  function gate(action, message) {
    if (requireAuth) requireAuth(action, message);
    else action();
  }

  async function toggleFollow() {
    gate(async () => {
      const next = !following;
      setFollowing(next);
      const result = next ? await followUser(profile.id) : await unfollowUser(profile.id);
      if (result?.error) setFollowing(!next);
    }, 'Sign in to follow this citizen.');
  }

  async function toggleBlock() {
    gate(async () => {
      setIsBlocked(!isBlocked);
    }, 'Sign in to block this citizen.');
  }

  const posts_ = (
    <>
      {postsLoading ? (
        <>
          {isOwnProfile && <PostPromptCardSkeleton />}
          <FeedCardSkeleton />
        </>
      ) : (
        <>
          {isOwnProfile && (
            <PostPromptCard
              avatarBg={avatarBg}
              avatarInitials={avatarInitials}
              avatarIsImage={avatarIsImage}
              onWrite={openWrite ?? (() => setPage?.('writefb'))}
            />
          )}
          {postsError ? <ErrorState title="Couldn't load activity." onRetry={refresh} /> : null}
          {!postsError && posts.length === 0 ? (
            <EmptyState
              icon={IconTimeline}
              title={isOwnProfile ? 'No posts yet' : 'No public posts yet'}
              message={isOwnProfile ? 'Use the prompt above to write your first post.' : "This person hasn't posted yet."}
            />
          ) : null}
          {!postsError && posts.map((post) => <FeedCard key={post.id} post={post} />)}
        </>
      )}
    </>
  );

  // Settings and Edit profile are Focus pages of their own (design-audit §11.3).
  if (isOwnProfile && (activeTab === 'settings' || activeTab === 'edit')) {
    return (
      <div className={styles.focus}>
        <Button variant="link" className={styles.back} onClick={() => switchTab('timeline')}>
          <IconBack size={16} aria-hidden="true" />
          Your profile
        </Button>
        {activeTab === 'settings' ? <SettingsPage setPage={setPage} embedded /> : <EditProfilePage setPage={setPage} embedded />}
      </div>
    );
  }

  const stats = [
    [profile?.following_count || 0, 'following'],
    [profile?.followers_count || 0, profile?.followers_count === 1 ? 'follower' : 'followers'],
    [profile?.raisesCount || 0, profile?.raisesCount === 1 ? 'raise' : 'raises'],
    [profile?.resolvedCount || 0, 'resolved'],
  ];

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Avatar size="xl" name={username} src={avatarIsImage ? avatarBg : undefined} bg={!avatarIsImage ? avatarBg : undefined} decorative />
        <div className={styles.identity}>
          <h1>{username}</h1>
          {profile?.barangay ? <p className={styles.meta}>{profile.barangay}</p> : null}
          <p className={styles.meta}>{stats.map(([n, label]) => `${n} ${label}`).join(' · ')}</p>
        </div>
        <div className={styles.actions}>
          {isOwnProfile ? (
            <>
              <Button variant="secondary" onClick={() => switchTab('edit')}>Edit profile</Button>
              <Button variant="secondary" size="icon" aria-label="Settings" onClick={() => switchTab('settings')}>
                <IconSettings size={20} aria-hidden="true" />
              </Button>
            </>
          ) : (
            <>
              <Button variant={following ? 'secondary' : 'primary'} aria-pressed={following} onClick={toggleFollow}>
                {following ? 'Following' : <><IconFollow size={16} aria-hidden="true" />Follow</>}
              </Button>
              <Button variant="secondary" onClick={toggleBlock}>
                <IconBlock size={16} aria-hidden="true" />
                {isBlocked ? 'Unblock' : 'Block'}
              </Button>
            </>
          )}
        </div>
      </header>

      {isOwnProfile ? (
        <div className={styles.tabsBar}>
          <SegmentedControl label="Profile" items={PROFILE_TABS} value={activeTab} onChange={switchTab} />
        </div>
      ) : null}

      <div className={styles.content}>
        {profileLoading ? <FeedCardSkeleton /> : null}
        {!profileLoading && profileError ? (
          <ErrorState title="Couldn't load this profile." message="Try again in a moment." />
        ) : null}
        {!profileLoading && activeTab === 'timeline' ? posts_ : null}
        {!profileLoading && activeTab === 'activity-log' && isOwnProfile ? <ActivityLogPage embedded /> : null}
        {!profileLoading && activeTab === 'drafts' && isOwnProfile ? <DraftsPage setPage={setPage} embedded /> : null}
        {!profileLoading && activeTab === 'saved' && isOwnProfile ? <SavedPage setPage={setPage} embedded /> : null}
      </div>
    </div>
  );
}
