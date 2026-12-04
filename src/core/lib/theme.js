// Light / Dark / System (design-audit §12.1). The choice is a per-device
// preference, so it lives in localStorage; app/layout.jsx applies it before paint.
export const THEME_KEY = 'citisense:theme';
export const THEME_CHOICES = ['system', 'light', 'dark'];

export function getThemeChoice() {
  try {
    const saved = window.localStorage.getItem(THEME_KEY);
    return THEME_CHOICES.includes(saved) ? saved : 'system';
  } catch {
    return 'system';
  }
}

export function resolveTheme(choice) {
  if (choice === 'light' || choice === 'dark') return choice;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function applyTheme(choice = getThemeChoice()) {
  const theme = resolveTheme(choice);
  document.documentElement.dataset.theme = theme;
  // A manual choice can differ from the system, so the browser bar follows the app.
  document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => {
    meta.setAttribute('content', theme === 'dark' ? '#111827' : '#ffffff');
  });
}

export function setThemeChoice(choice) {
  try { window.localStorage.setItem(THEME_KEY, choice); } catch { /* private mode: applies for this visit only */ }
  applyTheme(choice);
}

// Runs inline in <head> before the first paint, so there is no light flash. Keep in step with resolveTheme.
export const THEME_BOOT_SCRIPT = `(function(){var c='system';try{c=localStorage.getItem('${THEME_KEY}')||'system'}catch(e){}var d=c==='dark'||(c!=='light'&&matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.dataset.theme=d?'dark':'light'})()`;
