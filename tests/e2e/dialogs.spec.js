import { test, expect } from '@playwright/test';
import { DESKTOP, asCitizen, open, dialogs, focusIsInsideDialog } from './helpers.js';

test.use({ viewport: DESKTOP });

// Opening a dialog moves focus in, Tab stays inside, Escape closes only that
// dialog, and focus goes back to the button that opened it.
async function expectAccessibleDialog(page, trigger) {
  const before = await dialogs(page).count();
  const triggerHandle = await trigger.elementHandle();
  await trigger.click();
  await expect(dialogs(page)).toHaveCount(before + 1);

  const name = await page.evaluate(() => {
    const all = document.querySelectorAll('[role=dialog],[role=alertdialog]');
    const dialog = all[all.length - 1];
    const id = dialog.getAttribute('aria-labelledby');
    return (id && document.getElementById(id)?.textContent?.trim()) || dialog.getAttribute('aria-label') || '';
  });
  expect(name, 'dialog has an accessible name').not.toBe('');
  expect(await focusIsInsideDialog(page)).toBe(true);

  for (let i = 0; i < 25; i++) {
    await page.keyboard.press('Tab');
    expect(await focusIsInsideDialog(page), `focus escaped after ${i + 1} Tab presses`).toBe(true);
  }

  await page.keyboard.press('Escape');
  await expect(dialogs(page)).toHaveCount(before);
  await expect.poll(() => triggerHandle.evaluate((el) => el === document.activeElement || el.contains(document.activeElement))).toBe(true);
}

test.describe('signed in', () => {
  test.beforeEach(async ({ page }) => asCitizen(page));

  test('report, status timeline and discussion dialogs', async ({ page }) => {
    await open(page, '/feed/for-you');
    await expectAccessibleDialog(page, page.getByRole('button', { name: 'Report feedback' }).first());
    await expectAccessibleDialog(page, page.getByRole('button', { name: /Under Review/ }).first());
    await expectAccessibleDialog(page, page.getByRole('button', { name: /Discuss feedback/ }).first());
  });

  test('nested dialogs close one at a time', async ({ page }) => {
    await open(page, '/feed/for-you');
    await page.getByRole('button', { name: /Discuss feedback/ }).first().click();
    await expect(dialogs(page)).toHaveCount(1);
    await expectAccessibleDialog(page, dialogs(page).getByRole('button', { name: 'Report feedback' }));
    await expect(dialogs(page)).toHaveCount(1);
  });

  test('report citizen dialog on the post page', async ({ page }) => {
    await open(page, '/post/demo-1');
    await expectAccessibleDialog(page, page.getByRole('button', { name: /Report citizen/ }));
  });

  test('write page: mark location and discard confirmation', async ({ page }) => {
    await open(page, '/write');
    await expectAccessibleDialog(page, page.getByRole('button', { name: /Mark location/ }));
    await page.locator('textarea').first().fill('Streetlight out on Rizal St.');
    await expectAccessibleDialog(page, page.getByRole('button', { name: /Discard changes/ }));
  });
});

test('guest auth dialog', async ({ page }) => {
  await open(page, '/');
  await expectAccessibleDialog(page, page.getByRole('button', { name: 'Log in' }).first());
});
