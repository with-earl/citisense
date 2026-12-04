// Demo mode is for local development and automated tests only.
// It is off unless NEXT_PUBLIC_ENABLE_DEMO_AUTH=true, which production never sets.
export const DEMO_ENABLED = process.env.NEXT_PUBLIC_ENABLE_DEMO_AUTH === 'true';

// Per-browser switches the tests set in localStorage, e.g. citisense:demo-session = '1'.
export function demoFlag(name) {
  if (!DEMO_ENABLED || typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(`citisense:demo-${name}`) === '1';
  } catch {
    return false;
  }
}
