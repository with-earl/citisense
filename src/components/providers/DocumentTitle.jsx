'use client';

import { useEffect } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';

// Every route gets its own tab title (WCAG 2.4.2). Pages are client components,
// so titles are set here from the path rather than through route metadata.
const TITLES = [
  [/^\/(feed|home)\/following$/, 'Following'],
  [/^\/(feed|home)\/(barangay|neighbor)$/, 'Your barangay'],
  [/^\/$|^\/(feed|home)(\/.*)?$/, 'Feed'],
  [/^\/feedbox$/, 'Feedbox'],
  [/^\/lgu$/, 'LGU Performance'],
  [/^\/track$/, 'Track'],
  [/^\/write$/, 'Write feedback'],
  [/^\/notifications$/, 'Notifications'],
  [/^\/(post|discuss)\/[^/]+$/, 'Post'],
  [/^\/feedback\/[^/]+\/timeline$/, 'Status timeline'],
  [/^\/profile(\/timeline)?$/, 'Your profile'],
  [/^\/profile\/edit$/, 'Edit profile'],
  [/^\/(profile\/)?saved$/, 'Saved'],
  [/^\/(profile\/)?(drafts)$/, 'Drafts'],
  [/^\/(profile\/)?for-later$/, 'For later'],
  [/^\/profile\/activity-log$/, 'Activity log'],
  [/^\/(profile\/)?(settings|support)$/, 'Settings and support'],
  [/^\/profile\/([^/]+)$/, (match) => `@${decodeURIComponent(match[1])}`],
  [/^\/setup$/, 'Set up your account'],
  [/^\/create-password$/, 'Create password'],
  [/^\/agreement$/, 'Privacy Policy and User Agreement'],
  [/^\/auth\/callback$/, 'Signing in'],
  [/^\/auth$/, 'Log in or sign up'],
];

function titleFor(pathname, query) {
  if (pathname === '/search') return query ? `Search: ${query}` : 'Search';
  for (const [pattern, title] of TITLES) {
    const match = pathname.match(pattern);
    if (match) return typeof title === 'function' ? title(match) : title;
  }
  return null;
}

export default function DocumentTitle() {
  const pathname = usePathname() ?? '/';
  const query = useSearchParams()?.get('q') ?? '';

  useEffect(() => {
    const path = pathname.length > 1 ? pathname.replace(/\/$/, '') : pathname;
    const title = titleFor(path, query.trim());
    document.title = title ? `${title} · CitiSense` : 'CitiSense';
  }, [pathname, query]);

  return null;
}
