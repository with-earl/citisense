import { IconLocation } from '@/components/ui/icons.js';
import styles from './RightAside.module.css';

export default function DefaultAside() {
  return (
    <div className={styles.widget}>
      <div className={styles.widgetTitle}>
        <IconLocation size={16} /> Local context
      </div>
      <div className={styles.areaCard}>
        <IconLocation size={20} />
        <div>
          <div className={styles.areaName}>Urdaneta City</div>
          <div className={styles.areaSub}>Civic signals and public service feedback</div>
        </div>
      </div>
    </div>
  );
}
