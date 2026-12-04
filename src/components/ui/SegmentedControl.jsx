import * as TabsPrimitive from '@radix-ui/react-tabs';
import styles from './SegmentedControl.module.css';

/**
 * Mutually exclusive views (design-audit §11.1): Feed tabs, Track status,
 * profile sections, notification filters. Scrolls sideways when it overflows.
 * items: [{ value, label, count? }].
 */
export default function SegmentedControl({ items, value, onChange, label, className = '' }) {
  return (
    <TabsPrimitive.Root value={value} onValueChange={onChange} className={`${styles.root} ${className}`.trim()}>
      <TabsPrimitive.List className={styles.list} aria-label={label}>
        {items.map((item) => (
          // Views swap the content below or change the route; there are no tab panels to point at.
          <TabsPrimitive.Trigger key={item.value} value={item.value} className={styles.item} aria-controls={undefined}>
            {item.label}
            {item.count != null ? <span className={styles.count}>{item.count}</span> : null}
          </TabsPrimitive.Trigger>
        ))}
      </TabsPrimitive.List>
    </TabsPrimitive.Root>
  );
}
