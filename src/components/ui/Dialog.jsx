'use client';

import { useState } from 'react';
import * as RadixDialog from '@radix-ui/react-dialog';

/**
 * One accessible behaviour for every modal: Escape and outside click close it,
 * focus moves in, stays trapped, and returns to the trigger; page scroll locks.
 * Each component keeps its own overlay and panel styles.
 *
 * Name the dialog either by wrapping its visible heading in <DialogTitle asChild>
 * or by passing `label` (rendered as a screen-reader-only title).
 *
 * `sheet`: on phones it rises from the bottom as a sheet (design-audit §10.1);
 * on wider screens it stays a centred dialog. Styles live in styles/sheet.css.
 */
export default function Dialog({
  open = true,
  onClose,
  overlayClassName,
  className,
  label,
  returnFocusRef,
  sheet = false,
  children,
  ...contentProps
}) {
  // Radix returns focus to its own Trigger, which these dialogs don't use.
  // Remember what had focus when the dialog appeared and go back to it on close.
  const [returnFocusTo] = useState(() => (typeof document === 'undefined' ? null : document.activeElement));

  function restoreFocus(event) {
    event.preventDefault();
    // returnFocusRef: for dialogs opened from a menu item, which is gone by the time the dialog closes.
    const target = returnFocusRef?.current ?? returnFocusTo;
    if (target && target !== document.body && document.contains(target)) target.focus();
  }

  return (
    <RadixDialog.Root open={open} onOpenChange={(next) => { if (!next) onClose?.(); }}>
      <RadixDialog.Portal>
        <RadixDialog.Overlay className={overlayClassName} data-sheet-overlay={sheet || undefined}>
          <RadixDialog.Content
            className={className}
            data-sheet={sheet || undefined}
            aria-describedby={undefined}
            onCloseAutoFocus={restoreFocus}
            {...contentProps}
          >
            {label ? <RadixDialog.Title className="visually-hidden">{label}</RadixDialog.Title> : null}
            {children}
          </RadixDialog.Content>
        </RadixDialog.Overlay>
      </RadixDialog.Portal>
    </RadixDialog.Root>
  );
}

export const DialogTitle = RadixDialog.Title;
