import { StatusIcon } from '@/components/ui/icons.js';
import styles from './StatusTrack.module.css';

// The four steps every post moves through. On hold and Dismissed branch off a step.
const STEPS = ['Under review', 'Verified', 'In progress', 'Resolved'];

const STATUS = {
  'Under Review': { key: 'under_review', label: 'Under review', step: 0 },
  Verified: { key: 'verified', label: 'Verified', step: 1 },
  'In Progress': { key: 'in_progress', label: 'In progress', step: 2 },
  'On Hold': { key: 'on_hold', label: 'On hold', step: 2 },
  Resolved: { key: 'resolved', label: 'Resolved', step: 3 },
  Dismissed: { key: 'dismissed', label: 'Dismissed', step: 0 },
};

export function getStatusMeta(status) {
  return STATUS[status] ?? STATUS['Under Review'];
}

/** Pill with the status icon and label, in the status colour. */
export function StatusBadge({ status, size = 'sm' }) {
  const meta = getStatusMeta(status);
  const Icon = StatusIcon[meta.key];
  return (
    <span className={`${styles.badge} ${size === 'md' ? styles.badgeMd : ''}`} data-status={meta.key}>
      <Icon size={16} aria-hidden="true" />
      {meta.label}
    </span>
  );
}

/**
 * Compact status track for cards: badge, four-step line, SLA label.
 * With onClick it is one button that opens the status timeline.
 */
export default function StatusTrack({ status, sla, slaLate = false, onClick }) {
  const meta = getStatusMeta(status);
  const branched = meta.key === 'on_hold' || meta.key === 'dismissed';
  // Screen readers hear "Status: Under review, Reply due in 1 day, step 1 of 4";
  // the visible text stays a contiguous part of the name.
  const stepText = branched ? '' : `, step ${meta.step + 1} of ${STEPS.length}`;

  const content = (
    <>
      <span className="visually-hidden">Status: </span>
      <StatusBadge status={status} />
      <span className={styles.line} aria-hidden="true">
        {STEPS.map((step, index) => {
          const done = index < meta.step || (index === meta.step && !branched);
          return (
            <span
              key={step}
              className={[
                styles.dot,
                done ? styles.dotDone : '',
                index === meta.step && branched ? styles.dotBranch : '',
              ].filter(Boolean).join(' ')}
            />
          );
        })}
      </span>
      {sla ? <span className={`${styles.sla} ${slaLate ? styles.slaLate : ''}`}><span className="visually-hidden">, </span>{sla}</span> : null}
      <span className="visually-hidden">{stepText}{onClick ? '. View status timeline' : ''}</span>
    </>
  );

  if (!onClick) {
    return <div className={styles.track} data-status={meta.key}>{content}</div>;
  }

  return (
    <button
      type="button"
      className={`${styles.track} ${styles.trackButton}`}
      data-status={meta.key}
      onClick={onClick}
    >
      {content}
    </button>
  );
}
