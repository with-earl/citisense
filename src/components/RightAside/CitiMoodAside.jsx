import { IconLocation, IconOffice, IconOfficial, IconPeople } from '@/components/ui/icons.js';
import { URDANETA_BARANGAYS } from '../../constants/index.js';
import styles from './RightAside.module.css';

const CITY_FACTS = [
  { label: 'Location', value: '5th District, Pangasinan' },
  { label: 'Founded', value: 'January 8, 1858' },
  { label: 'Cityhood', value: 'March 21, 1998' },
  { label: 'Barangays', value: String(URDANETA_BARANGAYS.length) },
];

const CITY_LEADERS = [
  { label: 'Mayor', value: 'Julio F. Parayno III' },
  { label: 'Vice Mayor', value: 'Jimmy D. Parayno' },
];

export default function CitiMoodAside() {
  return (
    <section className={styles.cityProfileCard}>
      <div className={styles.cityProfileGlow} aria-hidden />

      <div className={styles.cityProfileTop}>
        <div className={styles.cityProfileBadge}>
          <IconOffice size={20} />
          <span>Your City</span>
        </div>
        <div className={styles.cityProfileIcon}>
          <IconLocation size={24} />
        </div>
      </div>

      <div className={styles.cityProfileHeader}>
        <h3>Urdaneta City</h3>
        <p>
          A component city in Pangasinan and a regional bagsakan hub, with civic activity shaped by service access,
          mobility, and barangay-level concerns.
        </p>
      </div>

      <div className={styles.cityFactGrid}>
        {CITY_FACTS.map((item, index) => (
          <div key={item.label} className={styles.cityFactCard}>
            <span className={styles.cityFactLabel}>{item.label}</span>
            <strong>{item.value}</strong>
            <span className={styles.cityFactIcon} aria-hidden>
              {index === 0 && <IconLocation size={16} />}
              {index === 1 && <IconOfficial size={16} />}
              {index === 2 && <IconOffice size={16} />}
              {index === 3 && <IconLocation size={16} />}
            </span>
          </div>
        ))}
      </div>

      <div className={styles.citySection}>
        <div className={styles.citySectionTitle}>
          <IconPeople size={16} />
          <span>City leadership</span>
        </div>
        <div className={styles.cityLeaderList}>
          {CITY_LEADERS.map((leader) => (
            <div key={leader.label} className={styles.cityLeaderRow}>
              <span>{leader.label}</span>
              <strong>{leader.value}</strong>
            </div>
          ))}
        </div>
      </div>

      <div className={styles.citySection}>
        <div className={styles.citySectionTitle}>
          <IconLocation size={16} />
          <span>Barangays</span>
        </div>
        <div className={styles.cityChipWrap}>
          {URDANETA_BARANGAYS.map((barangay) => (
            <span key={barangay} className={styles.cityChip}>
              {barangay}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
