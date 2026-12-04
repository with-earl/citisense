'use client';

import Link from 'next/link';
import { IconSearch } from '@/components/ui/icons.js';
import Button from '../src/components/ui/Button.jsx';
import styles from './not-found.module.css';

// design-audit §11.3: plain explanation and one way back.
export default function NotFoundContent() {
  return (
    <main className={styles.page}>
      <IconSearch size={32} aria-hidden="true" className={styles.icon} />
      <h1>Page not found</h1>
      <p>This page doesn&apos;t exist, or it has moved. Check the link, or start again from the feed.</p>
      <Button asChild variant="primary">
        <Link href="/feed/for-you">Go to feed</Link>
      </Button>
    </main>
  );
}
