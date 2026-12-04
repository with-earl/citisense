'use client';

import { Suspense, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AppContext } from '@core/context/AppContext.jsx';
import MobileTabBar, { NavRail } from './PrimaryNav.jsx';
import RightAside from '../RightAside/RightAside.jsx';
import TopHeader from '../TopHeader/TopHeader.jsx';
import OfflineBanner from '../OfflineBanner/OfflineBanner.jsx';
import DiscussionModal from '../DiscussionModal/DiscussionModal.jsx';
import { useAuth } from '@core/context/AuthContext.jsx';
import { useNotifications } from '@core/hooks/useNotifications.js';
import { routes } from '@core/lib/navigation/routes.js';
import styles from '../../App.module.css';

function buildSearchHref(query) {
  const trimmed = String(query ?? '').trim();
  return trimmed ? `${routes.search}?q=${encodeURIComponent(trimmed)}` : routes.search;
}

export default function CitizenLayoutShell({
  routeKey,
  hideAside = false,
  hideMobileNav = false,
  plainShell = false,
  backgroundless = false,
  customAside,
  children,
  ...asideProps
}) {
  const router = useRouter();
  const { isAuthenticated, session } = useAuth();
  // One fetch shared by the header bell and the Alerts tab.
  const { notifications, unreadCount } = useNotifications({ userId: session?.user?.id, limit: 40 });
  const searchQueryRef = useRef('');
  const [setupDraft, setSetupDraft] = useState(null);
  const [discussionPost, setDiscussionPost] = useState(null);

  const useBlankShell = routeKey === 'create-password' || routeKey === 'write';
  const showTabBar = isAuthenticated && !hideMobileNav && !['write', 'setup', 'create-password'].includes(routeKey);
  const shellClassName = useMemo(
    () => `${styles.shell} ${plainShell ? styles.shellPlain : ''} ${useBlankShell ? styles.shellBlank : ''}`,
    [plainShell, useBlankShell],
  );

  function setSearchQuery(next) {
    searchQueryRef.current = String(next ?? '');
  }

  // Navigate, unless the target is the current page: then scroll to top
  // (the familiar tab-bar behaviour) instead of starting a navigation
  // that never completes.
  function go(href) {
    if (href === `${window.location.pathname}${window.location.search}`) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    window.dispatchEvent(new CustomEvent('citicontrol:trigger-loader'));
    router.push(href);
  }

  function navigate(nextPage) {
    switch (nextPage) {
      case 'feed':
        go(routes.homeForYou);
        break;
      case 'feedForYou':
        go(routes.homeForYou);
        break;
      case 'feedFollowing':
        go(routes.homeFollowing);
        break;
      case 'feedBarangay':
      case 'feedNeighbor':
        go(routes.homeBarangay);
        break;
      case 'explore':
      case 'feedbox':
        go(routes.explore);
        break;
      case 'lgu':
      case 'citimood':
      case 'cityPerformance':
      case 'lgu-performance':
        go(routes.lgu);
        break;
      case 'profile':
        go(routes.profile);
        break;
      case 'editProfile':
        go(routes.editProfile);
        break;
      case 'notifications':
        go(routes.notifications);
        break;
      case 'saved':
        go(routes.profileSaved);
        break;
      case 'drafts':
        go(routes.profileDrafts);
        break;
      case 'settings':
      case 'help':
        go(routes.profileSettings);
        break;
      case 'search':
        go(buildSearchHref(searchQueryRef.current));
        break;
      case 'track':
        go(routes.track);
        break;
      case 'writefb':
        go(routes.write);
        break;
      default:
        break;
    }
  }

  const appContextValue = useMemo(() => ({
    openDiscuss: (post) => {
      if (!post?.id) return;
      setDiscussionPost(post);
    },
    openSearch: (query) => {
      searchQueryRef.current = String(query ?? '');
      router.push(buildSearchHref(searchQueryRef.current));
    },
    openWrite: (shortcut) => {
      window.dispatchEvent(new CustomEvent('citicontrol:trigger-loader'));
      const url = shortcut ? `${routes.write}?shortcut=${shortcut}` : routes.write;
      router.push(url);
    },
    setSetupDraft,
    setupDraft,
  }), [router, setupDraft]);

  const mainContent = typeof children === 'function'
    ? children({ navigate, setSearchQuery })
    : children;

  return (
    <Suspense fallback={null}>
    <AppContext.Provider value={appContextValue}>
      <div
        className={shellClassName}
        data-has-tabbar={showTabBar ? 'true' : undefined}
      >

        {/* First stop for keyboard and screen-reader users (design-audit §12.22). */}
        <a href="#main-content" className="skip-link">Skip to content</a>
        <div className={styles.headerStack}>
          <TopHeader page={routeKey} setPage={navigate} setSearchQuery={setSearchQuery} notifications={notifications} unreadCount={unreadCount} />
          <OfflineBanner />
        </div>

        <div className={`${styles.content} ${hideAside ? styles.contentWide : ''} ${plainShell ? styles.contentPlain : ''}`}>
          <div className={`${styles.mainFrame} ${hideAside ? styles.mainFrameWide : ''} ${backgroundless ? styles.mainFrameNoSurface : ''}`}>
            <main id="main-content" tabIndex={-1} className={`${styles.mainCol} ${hideAside ? styles.mainColWide : ''} ${plainShell ? styles.mainColPlain : ''} ${backgroundless ? styles.mainColNoSurface : ''}`}>
              {mainContent}
            </main>
          </div>

          {!hideAside ? (
            <div className={styles.asideFrame}>
              {customAside ? customAside : (
                <RightAside page={routeKey} setPage={navigate} setSearchQuery={setSearchQuery} {...asideProps} />
              )}
            </div>
          ) : null}
        </div>

        {showTabBar ? (
          <>
            <MobileTabBar page={routeKey} setPage={navigate} unreadCount={unreadCount} />
            <NavRail page={routeKey} setPage={navigate} unreadCount={unreadCount} />
          </>
        ) : null}

        <DiscussionModal 
          post={discussionPost} 
          onClose={() => setDiscussionPost(null)} 
        />
      </div>
    </AppContext.Provider>
    </Suspense>
  );
}
