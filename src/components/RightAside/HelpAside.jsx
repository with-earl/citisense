import { IconFlag, IconGuide, IconInfo } from '@/components/ui/icons.js';
import styles from './RightAside.module.css';

export default function HelpAside({ setPage, setSearchQuery }) {
  function runSearch(value) {
    const query = String(value ?? '').trim();
    if (!query) return;
    setSearchQuery(query);
    setPage('search');
  }

  return (
    <div className={styles.widget}>
      <div className={styles.widgetTitle}>
        <IconInfo size={16} /> Quick support
      </div>
      <div className={styles.quickList}>
        <button onClick={() => runSearch('how to track feedback')} type="button">
          <IconGuide size={16} /> How tracking works
        </button>
        <button onClick={() => runSearch('what feedback is allowed')} type="button">
          <IconFlag size={16} /> What can be reported
        </button>
      </div>
    </div>
  );
}
