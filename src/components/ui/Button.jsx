import { Slot } from '@radix-ui/react-slot';
import { cva } from 'class-variance-authority';
import { IconLoading } from '@/components/ui/icons.js';
import styles from './Button.module.css';

const buttonVariants = cva(styles.button, {
  variants: {
    variant: {
      primary: styles.primary,
      secondary: styles.secondary,
      duotone: styles.duotone,
      outline: styles.outline,
      ghost: styles.ghost,
      link: styles.link,
      destructive: styles.destructive,
    },
    size: {
      sm: styles.sm,
      md: styles.md,
      lg: styles.lg,
      icon: styles.icon,
    },
  },
  defaultVariants: {
    variant: 'secondary',
    size: 'md',
  },
});

/**
 * `loading` shows a spinner, sets aria-busy and blocks repeat clicks; pass
 * `loadingLabel` (e.g. "Posting…") so the label says what is happening.
 */
export default function Button({
  as: Component = 'button',
  asChild = false,
  variant = 'secondary',
  size = 'md',
  className = '',
  loading = false,
  loadingLabel,
  disabled,
  children,
  ...props
}) {
  const Comp = asChild ? Slot : Component;

  return (
    <Comp
      className={buttonVariants({ variant, size, className })}
      disabled={disabled || loading || undefined}
      aria-busy={loading || undefined}
      {...props}
    >
      {asChild ? children : (
        <>
          {loading ? <IconLoading size={16} className={styles.spinner} aria-hidden="true" /> : null}
          {loading && loadingLabel ? loadingLabel : children}
        </>
      )}
    </Comp>
  );
}
