'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { IconError } from '@/components/ui/icons.js';
import Button from '../src/components/ui/Button.jsx';
import styles from './not-found.module.css';

export default function Error({ error, reset }) {
  useEffect(() => {
    console.error('Application error:', error);
  }, [error]);

  return (
    <main className={styles.page}>
      <IconError size={32} aria-hidden="true" className={styles.icon} />
      <h1>Something went wrong</h1>
      <p>This page stopped working. Try again, and if it keeps happening, go back to the feed.</p>
      {process.env.NODE_ENV === 'development' && (
        <details className={styles.details}>
          <summary>Error details</summary>
          <pre>{error?.message}</pre>
        </details>
      )}
      <div className={styles.actions}>
        <Button variant="primary" onClick={reset}>Try again</Button>
        <Button asChild variant="secondary">
          <Link href="/feed/for-you">Go to feed</Link>
        </Button>
      </div>
    </main>
  );
}
