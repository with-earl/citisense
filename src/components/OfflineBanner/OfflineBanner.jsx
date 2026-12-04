import { useEffect, useState } from 'react';
import { IconWarning } from '@/components/ui/icons.js';
import styles from './OfflineBanner.module.css';

// design-audit §12.11: say plainly when the connection drops, instead of letting
// screens look broken. shortcut: no offline cache yet, so it can't offer saved posts.
export default function OfflineBanner() {
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    const update = () => setOffline(!navigator.onLine);
    update();
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
    };
  }, []);

  return (
    <div role="status" className={offline ? styles.banner : 'visually-hidden'}>
      {offline ? (
        <>
          <IconWarning size={16} aria-hidden="true" />
          <span>You&apos;re offline. What you see may be out of date, and changes won&apos;t send until you reconnect.</span>
        </>
      ) : null}
    </div>
  );
}
