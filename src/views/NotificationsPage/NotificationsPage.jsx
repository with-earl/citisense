import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { IconAlerts, IconDiscuss, IconInfo, IconRaise, IconReact } from '@/components/ui/icons.js';
import { useAuth } from '@core/context/AuthContext.jsx';
import { useNotifications } from '@core/hooks/useNotifications.js';
import EmptyState from '../../components/ui/EmptyState.jsx';
import ErrorState from '../../components/ui/ErrorState.jsx';
import SegmentedControl from '../../components/ui/SegmentedControl.jsx';
import styles from './NotificationsPage.module.css';

const TYPE_ICON = {
  Raises: IconRaise,
  Replies: IconDiscuss,
  React: IconReact,
  System: IconInfo,
};

const READ_FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'unread', label: 'Unread' },
];

// Short fixed list, so a native select (design-audit §11.1).
const TYPE_FILTERS = [
  { value: 'all', label: 'All activity', matches: null },
  { value: 'raises', label: 'Raises', matches: ['Raises'] },
  { value: 'react', label: 'Reactions', matches: ['React'] },
  { value: 'discussion', label: 'Discussions', matches: ['Replies'] },
  { value: 'system', label: 'Updates from CitiSense', matches: ['System'] },
];

function NotificationRow({ item, onClick }) {
  const Icon = TYPE_ICON[item.type] ?? IconInfo;
  return (
    <button type="button" className={styles.row} data-unread={item.unread || undefined} onClick={onClick}>
      <span className={styles.rowIcon}>
        <Icon size={20} aria-hidden="true" />
      </span>
      <span className={styles.rowBody}>
        <span className={styles.rowMessage}><strong>{item.actor}</strong> {item.message}</span>
        <span className={styles.rowTime}>{item.time}</span>
      </span>
      {item.unread ? (
        <span className={styles.unreadDot}><span className="visually-hidden">Unread</span></span>
      ) : null}
    </button>
  );
}

export default function NotificationsPage() {
  const router = useRouter();
  const { session } = useAuth();
  const [readFilter, setReadFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const { notifications, markRead, loading, error, refresh } = useNotifications({ userId: session?.user?.id, limit: 120 });

  const filtered = useMemo(() => {
    const matches = TYPE_FILTERS.find((entry) => entry.value === typeFilter)?.matches;
    return notifications.filter((item) => {
      if (readFilter === 'unread' && !item.unread) return false;
      return !matches || matches.includes(item.type);
    });
  }, [notifications, readFilter, typeFilter]);

  const groups = useMemo(
    () => filtered.reduce((acc, item) => {
      acc[item.bucket] ??= [];
      acc[item.bucket].push(item);
      return acc;
    }, {}),
    [filtered],
  );

  const unreadCount = notifications.filter((item) => item.unread).length;
  const isFiltered = readFilter !== 'all' || typeFilter !== 'all';

  function openItem(item) {
    if (item?.id) markRead(item.id);
    if (item.page) {
      window.dispatchEvent(new CustomEvent('citicontrol:trigger-loader'));
      router.push(`/${item.page}`);
    }
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1>Notifications</h1>
        <p>Updates on your posts and discussions.</p>
      </header>

      <div className={styles.toolbar}>
        <SegmentedControl
          label="Show"
          items={READ_FILTERS.map((item) => ({ ...item, count: item.value === 'unread' && unreadCount > 0 ? unreadCount : null }))}
          value={readFilter}
          onChange={setReadFilter}
        />
        <select
          className={styles.select}
          aria-label="Type of activity"
          value={typeFilter}
          onChange={(event) => setTypeFilter(event.target.value)}
        >
          {TYPE_FILTERS.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
        </select>
      </div>

      {error ? <ErrorState title="Couldn't load notifications." onRetry={refresh} /> : null}
      {!error && loading && filtered.length === 0 ? (
        <p className={styles.loading} role="status">Loading notifications…</p>
      ) : null}
      {!error && !loading && filtered.length === 0 ? (
        <EmptyState
          icon={IconAlerts}
          title={isFiltered ? 'Nothing here' : "You're all caught up"}
          message={isFiltered ? 'Change the filters to see other notifications.' : 'Updates on your posts and discussions will appear here.'}
        />
      ) : null}

      {!error ? Object.entries(groups).map(([bucket, items]) => (
        <section key={bucket} className={styles.group}>
          <h2 className={styles.bucket}>{bucket}</h2>
          <ul className={styles.list}>
            {items.map((item) => (
              <li key={item.id}>
                <NotificationRow item={item} onClick={() => openItem(item)} />
              </li>
            ))}
          </ul>
        </section>
      )) : null}
    </div>
  );
}
