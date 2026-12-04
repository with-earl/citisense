'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { IconClose, IconError, IconInfo, IconSuccess, IconWarning } from '@/components/ui/icons.js';
import styles from './Toast.module.css';

const TOAST_TYPES = {
  success: { Icon: IconSuccess, className: styles.success },
  error: { Icon: IconError, className: styles.error },
  warning: { Icon: IconWarning, className: styles.warning },
  info: { Icon: IconInfo, className: styles.info },
};

let toastCount = 0;
const PENDING_TOASTS_KEY = 'citisense-pending-toasts';
// Minimum time a non-error toast stays visible; errors stay until dismissed.
const TOAST_DURATION_MS = 4000;

function canUseSessionStorage() {
  return typeof window !== 'undefined' && !!window.sessionStorage;
}

function normalizeToastOptions(message, typeOrOptions = 'info', duration) {
  const options = typeof typeOrOptions === 'object' && typeOrOptions !== null
    ? typeOrOptions
    : { type: typeOrOptions, duration };
  const type = options.type ?? 'info';

  return {
    message,
    type,
    duration: type === 'error' ? 0 : Math.max(options.duration ?? TOAST_DURATION_MS, TOAST_DURATION_MS),
    navigateTo: options.navigateTo ? String(options.navigateTo) : null,
  };
}

function readPendingToasts() {
  if (!canUseSessionStorage()) return [];

  try {
    const raw = window.sessionStorage.getItem(PENDING_TOASTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writePendingToasts(toasts) {
  if (!canUseSessionStorage()) return;
  if (!toasts.length) {
    window.sessionStorage.removeItem(PENDING_TOASTS_KEY);
    return;
  }

  window.sessionStorage.setItem(PENDING_TOASTS_KEY, JSON.stringify(toasts));
}

export function showToast(message, typeOrOptions = 'info', duration) {
  const toast = normalizeToastOptions(message, typeOrOptions, duration);
  const id = ++toastCount;
  const event = new CustomEvent('toast', {
    detail: {
      id,
      ...toast,
    },
  });
  window.dispatchEvent(event);
  return id;
}

export function queueToastAfterNavigation(message, typeOrOptions = 'info', duration) {
  const toast = normalizeToastOptions(message, typeOrOptions, duration);
  const pendingToasts = readPendingToasts();
  writePendingToasts([...pendingToasts, toast]);
}

export default function ToastContainer() {
  const pathname = usePathname();
  const router = useRouter();
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    const pushToast = (toast) => {
      const toastId = toast?.id ?? ++toastCount;
      const nextToast = { ...toast, id: toastId };
      setToasts((prev) => [...prev, nextToast]);
    };

    const handleToast = (event) => {
      pushToast(event.detail);
    };

    const flushPendingToasts = () => {
      const pendingToasts = readPendingToasts();
      if (!pendingToasts.length) return;

      writePendingToasts([]);
      pendingToasts.forEach((toast) => pushToast(toast));
    };

    window.addEventListener('toast', handleToast);
    window.addEventListener('citisense:flush-pending-toasts', flushPendingToasts);
    flushPendingToasts();

    return () => {
      window.removeEventListener('toast', handleToast);
      window.removeEventListener('citisense:flush-pending-toasts', flushPendingToasts);
    };
  }, []);

  useEffect(() => {
    window.dispatchEvent(new CustomEvent('citisense:flush-pending-toasts'));
  }, [pathname]);

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  function handleToastClick(toast) {
    if (!toast?.navigateTo) return;
    router.push(toast.navigateTo);
    removeToast(toast.id);
  }

  return (
    <div className={styles.container} aria-live="polite" aria-relevant="additions">
      {toasts.map((toast) => (
        <ToastItem
          key={toast.id}
          toast={toast}
          onDismiss={() => removeToast(toast.id)}
          onActivate={() => handleToastClick(toast)}
        />
      ))}
    </div>
  );
}

function ToastItem({ toast, onDismiss, onActivate }) {
  const [paused, setPaused] = useState(false);
  const dismissRef = useRef(onDismiss);
  dismissRef.current = onDismiss;
  const { Icon, className } = TOAST_TYPES[toast.type] || TOAST_TYPES.info;

  // Auto-dismiss, paused while the pointer or focus is on the toast.
  useEffect(() => {
    if (!toast.duration || paused) return undefined;
    const timer = window.setTimeout(() => dismissRef.current(), toast.duration);
    return () => window.clearTimeout(timer);
  }, [toast.duration, paused]);

  const content = (
    <>
      <Icon size={20} className={styles.icon} aria-hidden="true" />
      <span className={styles.message}>{toast.message}</span>
    </>
  );

  return (
    <div
      className={[styles.toast, className].join(' ')}
      role={toast.type === 'error' ? 'alert' : undefined}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {toast.navigateTo ? (
        <button type="button" className={styles.body} onClick={onActivate}>{content}</button>
      ) : (
        <span className={styles.body}>{content}</span>
      )}
      <button type="button" className={styles.close} onClick={onDismiss} aria-label="Dismiss notification">
        <IconClose size={16} aria-hidden="true" />
      </button>
    </div>
  );
}
