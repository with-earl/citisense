import styles from './Avatar.module.css';

function getInitials(name = '') {
  return String(name)
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('') || 'CS';
}

export default function Avatar({
  name,
  initials,
  src,
  bg,
  size = 'md',
  className = '',
  decorative = false,
}) {
  const display = initials || getInitials(name);
  const image = typeof src === 'string' && src.length > 0;
  const altText = name || display;

  return (
    <span
      className={[
        styles.avatar,
        styles[size] ?? styles.md,
        image ? styles.image : '',
        className,
      ].filter(Boolean).join(' ')}
      style={image ? { backgroundImage: `url(${src})` } : (bg ? { background: bg } : undefined)}
      // Decorative when the name is already written next to it.
      aria-label={decorative ? undefined : altText}
      role={decorative ? undefined : 'img'}
      aria-hidden={decorative || undefined}
    >
      {image ? null : display}
    </span>
  );
}
