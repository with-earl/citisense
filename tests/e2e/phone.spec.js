import { test, expect } from '@playwright/test';
import { DESKTOP, PHONE, asCitizen, open, expectNoHorizontalOverflow } from './helpers.js';

// Text size, bottom sheets and Write autosave (design-audit §12.22, §10.1, §12.6).

// The sheet slides up on open, so wait until its bottom edge settles.
async function sheetBottom(locator) {
  let last = -1;
  await expect.poll(async () => {
    const box = await locator.boundingBox();
    const bottom = Math.round(box.y + box.height);
    const settled = bottom === last;
    last = bottom;
    return settled;
  }, { intervals: [150] }).toBe(true);
  return last;
}

async function asResident(page) {
  await page.addInitScript(() => {
    localStorage.setItem('citisense:demo-session', '1');
    localStorage.setItem('citisense:demo-data', 'mock');
  });
}

test.describe('larger text', () => {
  test.use({ viewport: PHONE });

  test('type follows the reader’s text size and nothing scrolls sideways at 200%', async ({ page }) => {
    await asResident(page);
    // What a phone's "largest text" setting does to rem-based type.
    await page.addInitScript(() => {
      document.addEventListener('DOMContentLoaded', () => { document.documentElement.style.fontSize = '200%'; });
    });
    for (const route of ['/feed/for-you', '/write', '/explore', '/notifications', '/lgu']) {
      await open(page, route);
      await expectNoHorizontalOverflow(page);
    }
    await open(page, '/explore');
    // --text-title-1 is 1.5rem: 24 px normally, 48 px at 200%.
    await expect(page.getByRole('heading', { level: 1 })).toHaveCSS('font-size', '48px');
  });
});

test.describe('bottom sheets on phones', () => {
  test.use({ viewport: PHONE, isMobile: true, hasTouch: true });
  test.beforeEach(async ({ page }) => asResident(page));

  test('a long post menu opens as a sheet at the bottom of the screen', async ({ page }) => {
    await open(page, '/post/demo-p5');
    await page.locator('article').first().getByRole('button', { name: 'More actions' }).click();
    const sheet = page.getByRole('dialog', { name: 'Post options' });
    await expect(sheet.getByRole('button')).toHaveText(['Save for later', 'Copy link', 'Edit', 'Delete', 'Cancel']);
    expect(await sheetBottom(sheet)).toBe(PHONE.height);
    expect(Math.round((await sheet.boundingBox()).width)).toBe(PHONE.width);
    await sheet.getByRole('button', { name: 'Cancel' }).click();
    await expect(sheet).toBeHidden();
  });

  test('report opens as a sheet', async ({ page }) => {
    await open(page, '/post/demo-m08');
    await page.locator('article').first().getByRole('button', { name: 'More actions' }).click();
    await page.getByRole('menuitem', { name: /Report/ }).click();
    expect(await sheetBottom(page.getByRole('dialog', { name: 'Report feedback' }))).toBe(PHONE.height);
  });

  test('search filters open as a sheet with a results button', async ({ page }) => {
    await open(page, '/search?q=bagsakan');
    await page.getByRole('button', { name: /^Filters/ }).click();
    const sheet = page.getByRole('dialog', { name: 'Filters' });
    await expect(sheet.getByRole('combobox', { name: 'Type' })).toBeVisible();
    await sheet.getByRole('button', { name: /^Show \d+ posts?$/ }).click();
    await expect(sheet).toBeHidden();
  });
});

test.describe('bottom sheets stay dialogs and menus on desktop', () => {
  test.use({ viewport: DESKTOP });

  test('the same long menu is a dropdown on desktop', async ({ page }) => {
    await asResident(page);
    await open(page, '/post/demo-p5');
    await page.locator('article').first().getByRole('button', { name: 'More actions' }).click();
    await expect(page.getByRole('menuitem', { name: 'Delete' })).toBeVisible();
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });
});

test.describe('write autosave', () => {
  test.use({ viewport: PHONE });

  test('saves while typing, offers to continue, and clears on start over', async ({ page }) => {
    await asCitizen(page);
    await open(page, '/write');
    await page.getByRole('textbox', { name: 'What happened?' }).fill('Barado ang kanal sa Purok 2.');
    await page.getByRole('button', { name: 'Complaint' }).click();
    await expect(page.getByRole('status').filter({ hasText: 'Draft saved on this device' })).toBeVisible();

    await open(page, '/feed/for-you');
    await open(page, '/write');
    const offer = page.getByRole('region', { name: 'Unsent post' });
    await expect(offer).toContainText(/Continue your post from/);
    await offer.getByRole('button', { name: 'Continue' }).click();
    await expect(page.getByRole('textbox', { name: 'What happened?' })).toHaveValue('Barado ang kanal sa Purok 2.');
    await expect(page.getByRole('button', { name: 'Complaint' })).toHaveAttribute('aria-pressed', 'true');

    await open(page, '/write');
    await page.getByRole('region', { name: 'Unsent post' }).getByRole('button', { name: 'Start over' }).click();
    await open(page, '/write');
    await expect(page.getByRole('region', { name: 'Unsent post' })).toHaveCount(0);
  });
});
