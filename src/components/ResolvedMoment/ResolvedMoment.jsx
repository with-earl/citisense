import { useEffect, useState } from 'react';
import Button from '../ui/Button.jsx';
import styles from './ResolvedMoment.module.css';

const seenKey = (postId) => `citisense:resolved-seen:${postId}`;

/**
 * The poster's moment when their post is resolved (design-audit §13.1, Phase 6):
 * a check draws once, then it waits to be dismissed. Shown once per post on this
 * device. Reduced motion shows the finished check without drawing it (a11y.css).
 */
export default function ResolvedMoment({ postId }) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem(seenKey(postId))) return;
      localStorage.setItem(seenKey(postId), '1');
    } catch { /* storage blocked: still show it this once */ }
    setShow(true);
  }, [postId]);

  if (!show) return null;

  return (
    <section className={styles.moment} role="status" aria-label="Issue resolved">
      <svg className={styles.check} viewBox="0 0 40 40" aria-hidden="true">
        <circle cx="20" cy="20" r="17" />
        <path d="M12.5 20.5l5 5 10-11" />
      </svg>
      <div className={styles.copy}>
        <p className={styles.title}>Resolved</p>
        <p>The city marked this as fixed. Thank you for raising it.</p>
      </div>
      <Button variant="ghost" onClick={() => setShow(false)}>Dismiss</Button>
    </section>
  );
}
