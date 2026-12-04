import { IconAlerts, IconExplore, IconFeed, IconTrack, IconWrite, IconYou } from '@/components/ui/icons.js';
import styles from './PrimaryNav.module.css';

// Five destinations (design-audit §10): bottom tab bar on phones, side rail on tablets.
// Explore holds search and City performance too. Write and search live in the top bar on phones.
const TABS = [
  { key: 'feed', label: 'Feed', Icon: IconFeed, pages: ['feed'] },
  { key: 'explore', label: 'Explore', Icon: IconExplore, pages: ['explore', 'search', 'lgu'] },
  { key: 'track', label: 'Track', Icon: IconTrack, pages: ['track'] },
  { key: 'notifications', label: 'Alerts', Icon: IconAlerts, pages: ['notifications'] },
  { key: 'profile', label: 'You', Icon: IconYou, pages: ['profile', 'settings'] },
];

function NavItems({ page, setPage, unreadCount, className }) {
  return TABS.map(({ key, label, Icon, pages }) => {
    const active = pages.includes(page);
    const badge = key === 'notifications' && unreadCount > 0;
    return (
      <button
        key={key}
        type="button"
        className={className}
        aria-current={active ? 'page' : undefined}
        onClick={() => setPage(key)}
      >
        <span className={styles.iconWrap}>
          <Icon size={24} weight={active ? 'fill' : 'regular'} aria-hidden="true" />
          {badge ? (
            <span className={styles.badge} aria-hidden="true">{unreadCount > 99 ? '99+' : unreadCount}</span>
          ) : null}
        </span>
        <span>{label}</span>
        {badge ? <span className="visually-hidden">, {unreadCount} unread</span> : null}
      </button>
    );
  });
}

export default function MobileTabBar({ page, setPage, unreadCount = 0 }) {
  return (
    <nav className={styles.bar} aria-label="Primary">
      <NavItems page={page} setPage={setPage} unreadCount={unreadCount} className={styles.tab} />
    </nav>
  );
}

// Tablet (768-1199 px) navigation rail: Write first, then the same destinations.
export function NavRail({ page, setPage, unreadCount = 0 }) {
  return (
    <nav className={styles.rail} aria-label="Primary">
      <button type="button" className={styles.railWrite} onClick={() => setPage('writefb')}>
        <IconWrite size={24} aria-hidden="true" />
        <span>Write</span>
      </button>
      <NavItems page={page} setPage={setPage} unreadCount={unreadCount} className={styles.railItem} />
    </nav>
  );
}
