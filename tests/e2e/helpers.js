import { expect } from '@playwright/test';

export const PHONE = { width: 390, height: 844 };
export const SMALL_PHONE = { width: 360, height: 800 };
export const TABLET = { width: 834, height: 1194 };
export const DESKTOP = { width: 1440, height: 900 };

// Signed-in demo citizen with demo posts (demo mode only; see src/core/lib/demoMode.js).
export async function asCitizen(page, { data = true } = {}) {
  await page.addInitScript(({ withData }) => {
    localStorage.setItem('citisense:demo-session', '1');
    if (withData) localStorage.setItem('citisense:demo-data', '1');
  }, { withData: data });
}

export async function open(page, path) {
  await page.goto(path, { waitUntil: 'networkidle' });
  // Let client effects (session restore, data hooks) settle.
  await page.waitForTimeout(800);
}

export async function expectNoHorizontalOverflow(page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow, 'page is wider than the viewport').toBeLessThanOrEqual(0);
}

export const dialogs = (page) => page.locator('[role=dialog],[role=alertdialog]');

export async function focusIsInsideDialog(page) {
  return page.evaluate(() => !!document.activeElement?.closest('[role=dialog],[role=alertdialog]'));
}
