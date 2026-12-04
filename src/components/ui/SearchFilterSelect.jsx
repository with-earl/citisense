import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { IconDropdown, IconFilter } from '@/components/ui/icons.js';
import styles from './SearchFilterSelect.module.css';

/**
 * Accessible combobox (WAI-ARIA APG combobox pattern) used for categories,
 * locations and filters. Two forms, same API:
 * - searchable (default): a text field that filters the list;
 * - select-only (variant="flat" or searchable={false}): a button that opens the list.
 * A value is committed only when an option is chosen, never from raw typing.
 * Keys: ArrowDown/ArrowUp move, Home/End jump, Enter chooses, Escape closes.
 */
export default function SearchFilterSelect({
  value,
  options = [],
  onChange,
  placeholder = 'Select...',
  label,
  icon: Icon = IconFilter,
  emptyValue = 'all',
  fill = false,
  direction = 'down',
  disabled = false,
  variant = 'default',
  autoFocus = false,
  searchable = true,
  invalid = false,
  describedBy,
}) {
  const isSelectOnly = variant === 'flat' || !searchable;
  const listId = useId();
  const optionId = (index) => `${listId}-option-${index}`;
  const rootRef = useRef(null);
  const inputRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(-1);

  const selectedOption = useMemo(
    () => options.find((option) => option.value === value) ?? null,
    [options, value],
  );
  const selectedLabel = selectedOption && value !== emptyValue ? selectedOption.label : '';

  const filteredOptions = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (isSelectOnly || !normalized || normalized === selectedLabel.toLowerCase()) return options;
    return options.filter((option) => option.label.toLowerCase().includes(normalized));
  }, [isSelectOnly, options, query, selectedLabel]);

  // Show the chosen option's label whenever the value changes from outside.
  useEffect(() => {
    if (!isSelectOnly) setQuery(selectedLabel);
  }, [isSelectOnly, selectedLabel]);

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus();
  }, [autoFocus]);

  // Close on any pointer (mouse, touch, pen) outside the control.
  useEffect(() => {
    if (!open) return undefined;
    function handlePointerDown(event) {
      if (!rootRef.current?.contains(event.target)) close();
    }
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  });

  // Keep the highlighted option in view.
  useEffect(() => {
    if (!open || activeIndex < 0) return;
    document.getElementById(optionId(activeIndex))?.scrollIntoView({ block: 'nearest' });
  });

  function openList(index = -1) {
    if (disabled) return;
    setOpen(true);
    const current = filteredOptions.findIndex((option) => option.value === value);
    setActiveIndex(index >= 0 ? index : Math.max(current, 0));
  }

  function close() {
    setOpen(false);
    setActiveIndex(-1);
    if (!isSelectOnly) setQuery(selectedLabel);
  }

  function choose(option) {
    onChange(option.value);
    setOpen(false);
    setActiveIndex(-1);
    if (!isSelectOnly) setQuery(option.label);
  }

  function handleKeyDown(event) {
    const last = filteredOptions.length - 1;
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        if (!open) openList();
        else setActiveIndex((index) => Math.min(index + 1, last));
        break;
      case 'ArrowUp':
        event.preventDefault();
        if (!open) openList(last);
        else setActiveIndex((index) => Math.max(index - 1, 0));
        break;
      case 'Home':
        if (open) { event.preventDefault(); setActiveIndex(0); }
        break;
      case 'End':
        if (open) { event.preventDefault(); setActiveIndex(last); }
        break;
      case 'Enter':
        if (open && filteredOptions[activeIndex]) {
          event.preventDefault();
          choose(filteredOptions[activeIndex]);
        } else if (isSelectOnly) {
          event.preventDefault();
          openList();
        }
        break;
      case ' ':
        if (isSelectOnly) {
          event.preventDefault();
          if (open && filteredOptions[activeIndex]) choose(filteredOptions[activeIndex]);
          else openList();
        }
        break;
      case 'Escape':
        if (open) { event.preventDefault(); close(); }
        break;
      case 'Tab':
        if (open) close();
        break;
      default:
        break;
    }
  }

  function handleBlur() {
    // Clearing the field resets the filter; otherwise keep the last chosen value.
    if (!isSelectOnly && query.trim() === '' && value && value !== emptyValue) {
      onChange(options.some((option) => option.value === emptyValue) ? emptyValue : '');
    }
  }

  const comboboxProps = {
    role: 'combobox',
    'aria-expanded': open,
    'aria-controls': listId,
    'aria-haspopup': 'listbox',
    'aria-activedescendant': open && activeIndex >= 0 ? optionId(activeIndex) : undefined,
    'aria-label': label ?? placeholder,
    'aria-invalid': invalid || undefined,
    'aria-describedby': describedBy,
    'aria-disabled': disabled || undefined,
    onKeyDown: handleKeyDown,
  };
  const hasValue = value && value !== emptyValue;

  return (
    <div
      className={`${styles.categorySelect} ${fill ? styles.categorySelectFill : ''} ${disabled ? styles.categorySelectDisabled : ''} ${isSelectOnly ? styles.variantFlat : ''}`}
      ref={rootRef}
    >
      {isSelectOnly ? (
        <button
          type="button"
          className={styles.categoryInputWrap}
          disabled={disabled}
          onClick={() => (open ? close() : openList())}
          {...comboboxProps}
        >
          <Icon size={16} aria-hidden="true" />
          <span className={styles.flatLabel}>
            <span>{selectedOption ? selectedOption.label : placeholder}</span>
            <span className={styles.flatArrow} aria-hidden="true">
              {variant === 'flat' && hasValue ? (
                <IconFilter size={16} />
              ) : (
                <IconDropdown size={16} style={{ transform: open ? 'rotate(180deg)' : 'none' }} />
              )}
            </span>
          </span>
        </button>
      ) : (
        <div className={styles.categoryInputWrap}>
          <Icon size={16} aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setOpen(true);
              setActiveIndex(0);
            }}
            onClick={() => !open && openList()}
            onBlur={handleBlur}
            placeholder={placeholder}
            disabled={disabled}
            autoComplete="off"
            aria-autocomplete="list"
            data-ring="wrapper"
            className={styles.selectInput}
            {...comboboxProps}
          />
        </div>
      )}

      {open && !disabled ? (
        <ul
          id={listId}
          role="listbox"
          aria-label={label ?? placeholder}
          className={`${styles.categoryDropdown} ${direction === 'up' ? styles.categoryDropdownUp : ''}`}
        >
          {filteredOptions.length > 0 ? filteredOptions.map((option, index) => (
            // Options are reached through the combobox's aria-activedescendant, not focused directly.
            // eslint-disable-next-line jsx-a11y/click-events-have-key-events
            <li
              key={option.value}
              id={optionId(index)}
              role="option"
              aria-selected={value === option.value}
              className={[
                styles.categoryOption,
                value === option.value ? styles.categoryOptionActive : '',
                index === activeIndex ? styles.categoryOptionHighlighted : '',
              ].filter(Boolean).join(' ')}
              onPointerDown={(event) => event.preventDefault()}
              onClick={() => choose(option)}
              onPointerMove={() => setActiveIndex(index)}
            >
              {option.label}
            </li>
          )) : (
            <li className={styles.categoryEmpty} role="presentation">No matches found</li>
          )}
        </ul>
      ) : null}
    </div>
  );
}
