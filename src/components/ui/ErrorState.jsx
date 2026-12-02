import { WarningCircle } from '@phosphor-icons/react';
import Button from './Button.jsx';
import styles from './ErrorState.module.css';

// Shown when data fails to load: what happened, and a way to try again.
export default function ErrorState({
  title = "Couldn't load this.",
  message = 'Check your connection and try again.',
  onRetry,
}) {
  return (
    <div className={styles.wrap} role="alert">
      <WarningCircle size={32} weight="duotone" aria-hidden="true" className={styles.icon} />
      <p className={styles.title}>{title}</p>
      <p className={styles.message}>{message}</p>
      {onRetry ? <Button variant="primary" onClick={onRetry}>Try again</Button> : null}
    </div>
  );
}
