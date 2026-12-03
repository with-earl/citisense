import { IconSearch } from '@/components/ui/icons.js';
import Input from './Input.jsx';
import styles from './SearchInput.module.css';

export default function SearchInput({ className = '', inputClassName = '', ...props }) {
  return (
    <label className={[styles.wrap, className].filter(Boolean).join(' ')}>
      <IconSearch size={16} className={styles.icon} />
      <Input className={[styles.input, inputClassName].filter(Boolean).join(' ')} {...props} />
    </label>
  );
}
