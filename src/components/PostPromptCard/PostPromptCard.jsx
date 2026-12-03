import { IconGallery, IconLocation } from '@/components/ui/icons.js';
import Avatar from '../ui/Avatar.jsx';
import styles from './PostPromptCard.module.css';

/** Entry point to the composer at the top of the feed and your profile (signed-in only). */
export default function PostPromptCard({
  avatarBg,
  avatarInitials = 'C',
  avatarIsImage = false,
  placeholder = 'What do you want to raise?',
  onWrite,
  className,
}) {
  return (
    <section className={[styles.card, className].filter(Boolean).join(' ')} aria-label="Write feedback">
      <Avatar
        size="lg"
        name={avatarInitials}
        src={avatarIsImage ? avatarBg : undefined}
        bg={!avatarIsImage ? avatarBg : undefined}
        decorative
      />
      <button className={styles.prompt} type="button" onClick={() => onWrite?.()}>
        {placeholder}
      </button>
      <button className={styles.iconBtn} type="button" onClick={() => onWrite?.('media')} aria-label="Add photos">
        <IconGallery size={20} aria-hidden="true" />
      </button>
      <button className={styles.iconBtn} type="button" onClick={() => onWrite?.('location')} aria-label="Add location">
        <IconLocation size={20} aria-hidden="true" />
      </button>
    </section>
  );
}
