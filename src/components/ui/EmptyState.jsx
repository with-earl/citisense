import styles from './EmptyState.module.css';

// Nothing to show yet (design-audit §11.1): what is missing and at most one action.
// shortcut: a 32 px icon stands in for the mascot illustration until Phase 6.
export default function EmptyState({ icon: Icon, title, message, action }) {
  return (
    <div className={styles.wrap}>
      {Icon ? <Icon size={32} aria-hidden="true" className={styles.icon} /> : null}
      <p className={styles.title}>{title}</p>
      {message ? <p className={styles.message}>{message}</p> : null}
      {action}
    </div>
  );
}
