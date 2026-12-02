'use client';

import { ChartBar, Compass, House, ListChecks, UserCircle } from '@phosphor-icons/react';
import styles from './MobileTabBar.module.css';

// Primary destinations on phones. Write, search and notifications live in the top bar.
const TABS = [
  { key: 'feed', label: 'Feed', Icon: House, pages: ['feed'] },
  { key: 'feedbox', label: 'Feedbox', Icon: Compass, pages: ['feedbox'] },
  { key: 'lgu', label: 'LGU', Icon: ChartBar, pages: ['lgu'] },
  { key: 'track', label: 'Track', Icon: ListChecks, pages: ['track'] },
  { key: 'profile', label: 'You', Icon: UserCircle, pages: ['profile', 'settings'] },
];

export default function MobileTabBar({ page, setPage }) {
  return (
    <nav className={styles.bar} aria-label="Primary">
      {TABS.map(({ key, label, Icon, pages }) => {
        const active = pages.includes(page);
        return (
          <button
            key={key}
            type="button"
            className={styles.tab}
            aria-current={active ? 'page' : undefined}
            onClick={() => setPage(key)}
          >
            <Icon size={24} weight={active ? 'fill' : 'regular'} aria-hidden="true" />
            <span>{label}</span>
          </button>
        );
      })}
    </nav>
  );
}
