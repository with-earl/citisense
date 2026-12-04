'use client';

import { Suspense, useEffect, useState } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { useAuth } from '@core/context/AuthContext.jsx';
import styles from './NavigationLoader.module.css';

export default function NavigationLoader() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <Suspense fallback={null}>
      <NavigationLoaderInner />
    </Suspense>
  );
}

function NavigationLoaderInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { loading: authLoading } = useAuth();
  const [isNavigating, setIsNavigating] = useState(false);
  const [showBar, setShowBar] = useState(false);

  useEffect(() => {
    const triggerLoader = () => setIsNavigating(true);
    const stopLoader = () => setIsNavigating(false);

    window.addEventListener('citicontrol:trigger-loader', triggerLoader);
    window.addEventListener('citicontrol:stop-loader', stopLoader);
    return () => {
      window.removeEventListener('citicontrol:trigger-loader', triggerLoader);
      window.removeEventListener('citicontrol:stop-loader', stopLoader);
    };
  }, []);

  // Arriving on a new URL ends the navigation immediately.
  useEffect(() => {
    setIsNavigating(false);
  }, [pathname, searchParams]);

  // Show progress only when navigation is slower than 400 ms (Doherty threshold).
  // Give up after 8 s so a trigger without a URL change can never block the app.
  useEffect(() => {
    if (!isNavigating) {
      setShowBar(false);
      return undefined;
    }
    const showTimer = setTimeout(() => setShowBar(true), 400);
    const giveUpTimer = setTimeout(() => setIsNavigating(false), 8000);
    return () => {
      clearTimeout(showTimer);
      clearTimeout(giveUpTimer);
    };
  }, [isNavigating]);

  // Full-screen splash only while the session is genuinely being restored on first load.
  if (authLoading) {
    return (
      <div className={styles.loader} role="status" aria-label="Loading">
        <div className={styles.brandedContent}>
          <p className={styles.wordmark}>citisense</p>
          <p className={styles.tagline}>CITIZEN FEEDBACK PLATFORM</p>
        </div>
        <div className={styles.progressTrack}>
          <div className={styles.progressBar} />
        </div>
      </div>
    );
  }

  if (!showBar) return null;

  return (
    <div className={styles.topBar} role="progressbar" aria-label="Loading page">
      <div className={styles.progressBar} />
    </div>
  );
}
