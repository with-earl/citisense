// Demo mode is for local development and automated tests only.
// It is off unless NEXT_PUBLIC_ENABLE_DEMO_AUTH=true, which production never sets.
export const DEMO_ENABLED = process.env.NEXT_PUBLIC_ENABLE_DEMO_AUTH === 'true';

// Per-browser switches the tests set in localStorage, e.g. citisense:demo-session = '1'.
// citisense:demo-data is '1' for the small test fixtures or 'mock' for the full
// Urdaneta mock dataset (src/data/mock).
function read(name) {
  if (!DEMO_ENABLED || typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(`citisense:demo-${name}`);
  } catch {
    return null;
  }
}

export function demoFlag(name) {
  const value = read(name);
  return value === '1' || (name === 'data' && value === 'mock');
}

export function isMockData() {
  return read('data') === 'mock';
}

// Open any page with ?demo=mock to sign in as the mock resident with the full
// dataset, or ?demo=off to go back. Runs when this module first loads, before
// any data hook reads the switches.
if (DEMO_ENABLED && typeof window !== 'undefined') {
  const choice = new URLSearchParams(window.location.search).get('demo');
  try {
    if (choice === 'mock') {
      window.localStorage.setItem('citisense:demo-session', '1');
      window.localStorage.setItem('citisense:demo-data', 'mock');
    } else if (choice === 'off') {
      window.localStorage.removeItem('citisense:demo-session');
      window.localStorage.removeItem('citisense:demo-data');
    }
  } catch { /* storage blocked: demo stays off */ }
}
