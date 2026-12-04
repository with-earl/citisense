import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { IconAlerts, IconDiscuss, IconDropdown, IconInfo, IconRaise, IconSave, IconSearch, IconSettings, IconWrite, IconYou } from '@/components/ui/icons.js';
import { useAuth } from '@core/context/AuthContext.jsx';
import Avatar from '../ui/Avatar.jsx';
import Button from '../ui/Button.jsx';
import Menu from '../ui/Menu.jsx';
import Popover from '../ui/Popover.jsx';
import SearchInput from '../ui/SearchInput.jsx';
import styles from './TopHeader.module.css';

const NOTIFICATION_META = {
  Raises: IconRaise,
  Replies: IconDiscuss,
  System: IconInfo,
};

export default function TopHeader({ page, setPage, setSearchQuery, notifications, unreadCount = 0 }) {
  const { session, isAuthenticated, openModal, loading } = useAuth();
  const [notificationTab, setNotificationTab] = useState('all');
  const isOnboardingHeader = page === 'setup' || page === 'create-password';
  const isExplore = ['explore', 'search', 'lgu'].includes(page);

  // Keep the search input in sync with the URL's ?q= when on the search page
  const searchParams = useSearchParams();
  const urlQuery = page === 'search' ? (searchParams.get('q') ?? '') : '';
  const [searchVal, setSearchVal] = useState(urlQuery);
  useEffect(() => { setSearchVal(urlQuery); }, [urlQuery]);

  const headerNotifications = useMemo(() => {
    const visible = (notifications ?? []).filter((item) => notificationTab === 'all' || item.unread);
    return visible.slice(0, 4);
  }, [notificationTab, notifications]);

  const menuItems = useMemo(() => ([
    { key: 'profile', label: 'My profile', Icon: IconYou, onClick: () => setPage('profile') },
    { key: 'drafts', label: 'Drafts', Icon: IconWrite, onClick: () => setPage('drafts') },
    { key: 'saved', label: 'Saved', Icon: IconSave, onClick: () => setPage('saved') },
    { key: 'settings', label: 'Settings and support', Icon: IconSettings, onClick: () => setPage('settings') },
  ]), [setPage]);

  function runSearch(query) {
    const next = String(query ?? '').trim();
    if (!next) return;
    setSearchQuery(next);
    setPage('search');
  }

  return (
    <header className={styles.header}>
      <div className={[styles.inner, isOnboardingHeader ? styles.innerOnboarding : ''].filter(Boolean).join(' ')}>
        <div className={styles.left}>
          <button
            type="button"
            className={[styles.wordmark, page === 'search' ? styles.hideOnPhone : ''].filter(Boolean).join(' ')}
            onClick={() => setPage('feed')}
          >
            citisense
          </button>

          {isAuthenticated && !isOnboardingHeader ? (
          <nav className={styles.nav} aria-label="Primary navigation">
            <button
              type="button"
              className={[styles.navItem, page === 'feed' ? styles.navItemActive : ''].filter(Boolean).join(' ')}
              onClick={() => setPage('feed')}
              aria-current={page === 'feed' ? 'page' : undefined}
            >
              Feed
            </button>

            <button
              type="button"
              className={[styles.navItem, isExplore ? styles.navItemActive : ''].filter(Boolean).join(' ')}
              onClick={() => setPage('explore')}
              aria-current={isExplore ? 'page' : undefined}
            >
              Explore
            </button>

            <button
              type="button"
              className={[styles.navItem, page === 'track' ? styles.navItemActive : ''].filter(Boolean).join(' ')}
              onClick={() => setPage('track')}
              aria-current={page === 'track' ? 'page' : undefined}
            >
              Track
            </button>
          </nav>
          ) : null}
        </div>

        {!isOnboardingHeader ? (
        <div className={styles.right}>
          {loading ? (
            <div className={styles.loadingPlaceholder}>Loading...</div>
          ) : isAuthenticated ? (
            <>
              {/* On phones the field shows only on the search page; elsewhere a search button opens it. */}
              <SearchInput
                className={[styles.search, page === 'search' ? styles.searchActive : styles.hideOnPhone].join(' ')}
                aria-label="Search"
                autoFocus={page === 'search' && !urlQuery}
                placeholder="Search posts and people"
                value={searchVal}
                onChange={(e) => setSearchVal(e.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') runSearch(searchVal);
                }}
              />

              {page !== 'search' ? (
                <button
                  type="button"
                  className={[styles.iconButton, styles.phoneOnly].join(' ')}
                  onClick={() => setPage('search')}
                  aria-label="Search"
                >
                  <IconSearch size={24} aria-hidden="true" />
                </button>
              ) : null}

              <button
                type="button"
                className={[styles.iconButton, styles.phoneOnly].join(' ')}
                onClick={() => setPage('writefb')}
                aria-label="Write feedback"
              >
                <IconWrite size={24} aria-hidden="true" />
              </button>

              <Button className={styles.desktopOnly} variant="primary" size="md" onClick={() => setPage('writefb')}>
                Write
              </Button>

              <Popover
                align="end"
                panelClassName={styles.notificationPanel}
                trigger={(
                  <button
                    type="button"
                    className={[styles.notificationButton, styles.hideOnPhone].join(' ')}
                    aria-label={unreadCount > 0 ? `Notifications, ${unreadCount > 99 ? '99+' : unreadCount} unread` : 'Notifications'}
                  >
                    <IconAlerts size={20} />
                    {unreadCount > 0 ? <span className={styles.notificationDot}>{unreadCount > 99 ? '99+' : unreadCount}</span> : null}
                  </button>
                )}
              >
                <div className={styles.notificationHead}>
                  <div className={styles.notificationTabs} role="tablist" aria-label="Notification filters">
                    {['all', 'unread'].map((item) => (
                      <button
                        key={item}
                        type="button"
                        role="tab"
                        aria-selected={notificationTab === item}
                        className={[styles.notificationTab, notificationTab === item ? styles.notificationTabActive : ''].filter(Boolean).join(' ')}
                        onClick={() => setNotificationTab(item)}
                      >
                        {item === 'all' ? 'All' : 'Unread'}
                      </button>
                    ))}
                  </div>
                  <button type="button" className={styles.seeAllButton} onClick={() => setPage('notifications')}>
                    See all
                  </button>
                </div>

                <div className={styles.notificationList}>
                  {headerNotifications.length > 0 ? headerNotifications.map((item) => {
                    const Icon = NOTIFICATION_META[item.type] ?? IconInfo;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        className={styles.notificationItem}
                        onClick={() => setPage(item.page ?? 'notifications')}
                      >
                        <span className={styles.notificationItemIcon}>
                          <Icon size={16} />
                        </span>
                        <span className={styles.notificationItemBody}>
                          <span><strong>{item.actor}</strong> {item.message}</span>
                          <small>{item.time}</small>
                        </span>
                        {item.unread ? <span className={styles.notificationUnreadDot} /> : null}
                      </button>
                    );
                  }) : (
                    <div className={styles.notificationEmpty}>No unread notifications.</div>
                  )}
                </div>
              </Popover>

              <Menu
                align="end"
                items={menuItems}
                trigger={(
                  <button type="button" className={[styles.avatarTrigger, styles.hideOnPhone].join(' ')} aria-label="Profile menu">
                    <Avatar
                      size="md"
                      name={session?.user?.user_metadata?.username || session?.user?.email}
                      src={
                        typeof session?.user?.user_metadata?.avatar === 'string'
                        && session.user.user_metadata.avatar.startsWith('/avatars/')
                          ? session.user.user_metadata.avatar
                          : null
                      }
                    />
                    <span className={styles.avatarChevron}>
                      <IconDropdown size={16} />
                    </span>
                  </button>
                )}
              />
            </>
          ) : (
            <>
              <Button variant="secondary" size="md" onClick={() => openModal('login')}>
                Log in
              </Button>
              <Button variant="duotone" size="md" onClick={() => openModal('create')}>
                Sign up
              </Button>
            </>
          )}
        </div>
        ) : null}
      </div>
    </header>
  );
}
