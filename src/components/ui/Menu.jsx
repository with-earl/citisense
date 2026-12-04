import { cloneElement, useState } from 'react';
import * as DropdownMenuPrimitive from '@radix-ui/react-dropdown-menu';
import Dialog from './Dialog.jsx';
import { COMPACT, useMediaQuery } from '@core/hooks/useMediaQuery.js';
import styles from './Menu.module.css';

const DropdownMenuRoot = DropdownMenuPrimitive.Root;
const DropdownMenuTrigger = DropdownMenuPrimitive.Trigger;
const DropdownMenuContent = DropdownMenuPrimitive.Content;
const DropdownMenuItem = DropdownMenuPrimitive.Item;
const DropdownMenuPortal = DropdownMenuPrimitive.Portal;
const DropdownMenuSeparator = DropdownMenuPrimitive.Separator;

/** On phones, more than three choices open as a bottom sheet of large buttons (design-audit §10.1). */
function MenuSheet({ trigger, items, label }) {
  const [open, setOpen] = useState(false);
  const actions = items.filter((item) => item.type !== 'divider');
  return (
    <>
      {cloneElement(trigger, { onClick: () => setOpen(true), 'aria-haspopup': 'dialog', 'aria-expanded': open })}
      {open ? (
        <Dialog sheet label={label} onClose={() => setOpen(false)} overlayClassName={styles.sheetOverlay} className={styles.sheet}>
          <div className={styles.sheetList}>
            {actions.map((item) => {
              const Icon = item.Icon;
              return (
                <button
                  key={item.key}
                  type="button"
                  className={[styles.item, styles.sheetItem, item.tone === 'danger' ? styles.itemDanger : ''].filter(Boolean).join(' ')}
                  onClick={() => {
                    setOpen(false);
                    item.onClick?.();
                  }}
                >
                  {Icon ? <Icon size={20} aria-hidden="true" /> : null}
                  <span>{item.label}</span>
                </button>
              );
            })}
            <button type="button" className={[styles.item, styles.sheetItem, styles.sheetCancel].join(' ')} onClick={() => setOpen(false)}>
              Cancel
            </button>
          </div>
        </Dialog>
      ) : null}
    </>
  );
}

export default function Menu({ trigger, items, align = 'right', alignOffset = 0, className, label = 'Options' }) {
  const compact = useMediaQuery(COMPACT);
  if (compact && items.filter((item) => item.type !== 'divider').length > 3) {
    return <MenuSheet trigger={trigger} items={items} label={label} />;
  }

  return (
    <DropdownMenuRoot modal={false}>
      <DropdownMenuTrigger asChild>
        {trigger}
      </DropdownMenuTrigger>
      <DropdownMenuPortal>
        <DropdownMenuContent
          align={align}
          alignOffset={alignOffset}
          sideOffset={4}
          className={[styles.menu, className].filter(Boolean).join(' ')}
          collisionPadding={8}
          data-ring="wrapper"
        >
          {items.map((item) => {
            if (item.type === 'divider') {
              return <DropdownMenuSeparator key={item.key} className={styles.divider} />;
            }
            const Icon = item.Icon;
            return (
              <DropdownMenuItem
                key={item.key}
                className={[styles.item, item.active ? styles.itemActive : '', item.tone === 'danger' ? styles.itemDanger : ''].filter(Boolean).join(' ')}
                onSelect={item.onClick}
              >
                {Icon ? <Icon size={20} aria-hidden="true" /> : null}
                <span>{item.label}</span>
              </DropdownMenuItem>
            );
          })}
        </DropdownMenuContent>
      </DropdownMenuPortal>
    </DropdownMenuRoot>
  );
}

export { DropdownMenuRoot, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuPortal, DropdownMenuSeparator };
