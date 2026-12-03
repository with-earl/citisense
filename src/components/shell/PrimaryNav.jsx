'use client';

import { IconCityPerformance, IconExplore, IconFeed, IconTrack, IconWrite, IconYou } from '@/components/ui/icons.js';
import styles from './PrimaryNav.module.css';

// Primary destinations: bottom tab bar on phones, side rail on tablets (design-audit §10).
// Write, search and notifications live in the top bar on phones.
const TABS = [
  { key: 'feed', label: 'Feed', Icon: IconFeed, pages: ['feed'] },
  { key: 'feedbox', label: 'Feedbox', Icon: IconExplore, pages: ['feedbox'] },
  { key: 'lgu', label: 'LGU', Icon: IconCityPerformance, pages: ['lgu'] },
  { key: 'track', label: 'Track', Icon: IconTrack, pages: ['track'] },
  { key: 'profile', label: 'You', Icon: IconYou, pages: ['profile', 'settings'] },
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

// Tablet (768-1199 px) navigation rail: Write first, then the same destinations.
export function NavRail({ page, setPage }) {
  return (
    <nav className={styles.rail} aria-label="Primary">
      <button type="button" className={styles.railWrite} onClick={() => setPage('writefb')}>
        <IconWrite size={24} aria-hidden="true" />
        <span>Write</span>
      </button>
      {TABS.map(({ key, label, Icon, pages }) => {
        const active = pages.includes(page);
        return (
          <button
            key={key}
            type="button"
            className={styles.railItem}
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
