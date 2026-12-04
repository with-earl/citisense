import { test, expect } from '@playwright/test';
import { asCitizen, open, PHONE } from './helpers.js';

// Phase 6 (design-audit §13.1): dark theme, motion, sharing.

test.describe('dark theme', () => {
  test.use({ viewport: PHONE });
  test.beforeEach(async ({ page }) => asCitizen(page));

  test('follows the device by default', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await open(page, '/feed/for-you');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(11, 17, 32)');
    await page.emulateMedia({ colorScheme: 'light' });
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  });

  test('a choice in Settings wins over the device and survives a reload', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await open(page, '/profile/settings');
    await page.getByRole('combobox', { name: 'Appearance' }).selectOption('dark');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(page.locator('meta[name="theme-color"]').first()).toHaveAttribute('content', '#111827');
    await open(page, '/feed/for-you');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  });
});

test.describe('images', () => {
  test.use({ viewport: PHONE });

  test('avatars load resized through next/image, not the 1 MB originals', async ({ page }) => {
    await asCitizen(page);
    const avatarBytes = [];
    page.on('response', async (res) => {
      if (res.url().includes('/_next/image') && res.url().includes('avatars')) {
        avatarBytes.push((await res.body()).length);
      }
    });
    await open(page, '/feed/for-you');
    // The browser picks from srcset using sizes; currentSrc is what it loaded.
    const src = await page.locator('article img').first().evaluate((img) => img.currentSrc);
    expect(src).toMatch(/\/_next\/image\?url=%2Favatars%2F.+&w=(32|48|64|96|128)&/);
    expect(avatarBytes.length).toBeGreaterThan(0);
    expect(Math.max(...avatarBytes)).toBeLessThan(40_000);
  });
});

test.describe('motion', () => {
  test.use({ viewport: PHONE });
  test.beforeEach(async ({ page }) => asCitizen(page));

  test('Raise plays its lift once after a tap, not on load', async ({ page }) => {
    await open(page, '/feed/for-you');
    const raise = page.locator('article').first().getByRole('button', { name: /^Raise/ });
    await expect(raise).not.toHaveAttribute('data-pulse');
    await raise.click();
    await expect(raise).toHaveAttribute('aria-pressed', 'true');
    // Cleared when the animation ends.
    await expect(raise).not.toHaveAttribute('data-pulse', { timeout: 2000 });
  });

  test('the poster sees the Resolved moment once; others never do', async ({ page }) => {
    await open(page, '/post/demo-4');
    const moment = page.getByRole('status', { name: 'Issue resolved' });
    await expect(moment).toContainText('The city marked this as fixed.');
    await moment.getByRole('button', { name: 'Dismiss' }).click();
    await expect(moment).toBeHidden();
    await open(page, '/post/demo-4');
    await expect(page.getByRole('status', { name: 'Issue resolved' })).toHaveCount(0);
    await open(page, '/post/demo-3');
    await expect(page.getByRole('status', { name: 'Issue resolved' })).toHaveCount(0);
  });
});

test.describe('sharing previews', () => {
  test('pages carry a 1200×630 preview card; posts get their own', async ({ page, request }) => {
    await open(page, '/post/demo-1');
    const image = await page.locator('meta[property="og:image"]').getAttribute('content');
    expect(image).toMatch(/\/post\/demo-1\/opengraph-image/);
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary_large_image');
    for (const path of [new URL(image).pathname + new URL(image).search, '/opengraph-image']) {
      const res = await request.get(path);
      expect(res.status()).toBe(200);
      expect(res.headers()['content-type']).toBe('image/png');
    }
  });
});

test.describe('connection', () => {
  test.use({ viewport: PHONE });

  test('going offline shows a banner; coming back hides it', async ({ page, context }) => {
    await asCitizen(page);
    await open(page, '/feed/for-you');
    await expect(page.getByText("You're offline.", { exact: false })).toHaveCount(0);
    await context.setOffline(true);
    await expect(page.getByRole('status').filter({ hasText: "You're offline." })).toBeVisible();
    await context.setOffline(false);
    await expect(page.getByText("You're offline.", { exact: false })).toHaveCount(0);
  });
});
