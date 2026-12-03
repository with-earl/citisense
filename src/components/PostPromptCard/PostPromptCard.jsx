import { IconGallery, IconLocation, IconWrite, IconYou } from '@/components/ui/icons.js';
import { useAuth } from '@core/context/AuthContext.jsx';
import Avatar from '../ui/Avatar.jsx';
import styles from './PostPromptCard.module.css';

export default function PostPromptCard({
  avatarBg,
  avatarInitials = 'C',
  avatarIsImage = false,
  placeholder = 'What is happening in your area?',
  onWrite,
  hideActions = false,
  className,
}) {
  const { isAuthenticated, openModal } = useAuth();

  function handlePrimary() {
    if (isAuthenticated) onWrite?.();
    else openModal?.('login');
  }

  function handleSecondary() {
    if (isAuthenticated) onWrite?.();
    else openModal?.('create');
  }

  return (
    <section className={[styles.card, className].filter(Boolean).join(' ')}>
      <div className={styles.top}>
        <Avatar 
          size="lg" 
          name={avatarInitials} 
          src={avatarIsImage ? avatarBg : undefined} 
          bg={!avatarIsImage ? avatarBg : undefined} 
        />

        <div className={styles.promptWrap}>
          <IconWrite size={20} className={styles.promptIcon} />
          <button className={styles.promptBtn} type="button" onClick={handlePrimary}>
            <span>{placeholder}</span>
          </button>
        </div>

        <div className={styles.topActions}>
          <button className={[styles.iconBtn, styles.mediaBtn].join(' ')} type="button" onClick={() => onWrite?.('media')} title="Add media">
            <IconGallery size={20} aria-hidden="true" />
          </button>
          <button className={[styles.iconBtn, styles.locationBtn].join(' ')} type="button" onClick={() => onWrite?.('location')} title="Add location">
            <IconLocation size={20} aria-hidden="true" />
          </button>
        </div>
      </div>

      {!hideActions && (
        <div className={styles.bottom}>
          <div className={styles.copy}>
          </div>
          <div className={styles.actions}>
            <button className={styles.actionBtn} type="button" onClick={handlePrimary}>
              <IconWrite size={16} />
              <span>{isAuthenticated ? 'Write feedback' : 'Login to post'}</span>
            </button>
            <button className={styles.secondaryBtn} type="button" onClick={handleSecondary}>
              {isAuthenticated ? <IconWrite size={16} /> : <IconYou size={16} />}
              <span>{isAuthenticated ? 'Open composer' : 'Sign up'}</span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
