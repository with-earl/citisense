import { test, expect } from '@playwright/test';
import { PHONE, DESKTOP, asCitizen, open } from './helpers.js';

test.describe('error states (no backend, no demo data)', () => {
  test.use({ viewport: DESKTOP });
  test.beforeEach(async ({ page }) => asCitizen(page, { data: false }));

  for (const [route, message] of [
    ['/feed/for-you', "Couldn't load the feed."],
    ['/feedbox', "Couldn't load the feedbox."],
    ['/notifications', "Couldn't load notifications."],
    ['/track', "Couldn't load your posts"],
    ['/profile/citizen_jane', "Couldn't load activity."],
    ['/post/abc123', "Couldn't load this post."],
    ['/post/demo-1', "Couldn't load the discussion."],
    ['/feedback/abc123/timeline', "Couldn't load this timeline."],
  ]) {
    test(`${route} shows an error with Try again`, async ({ page }) => {
      await open(page, route);
      await expect(page.getByText(message).first()).toBeVisible();
      const retry = page.getByRole('button', { name: 'Try again' }).first();
      await expect(retry).toBeVisible();
      await retry.click();
      await expect(page.getByText(message).first()).toBeVisible();
    });
  }
});

test.describe('toasts', () => {
  test.use({ viewport: DESKTOP });

  test('success hides itself, error stays until dismissed and is red', async ({ page }) => {
    await asCitizen(page);
    await open(page, '/feed/for-you');
    await page.evaluate(() => {
      window.dispatchEvent(new CustomEvent('toast', { detail: { id: 901, message: 'Saved to drafts.', type: 'success', duration: 4000 } }));
      window.dispatchEvent(new CustomEvent('toast', { detail: { id: 902, message: "Couldn't post. Check your connection.", type: 'error', duration: 0 } }));
    });
    await page.mouse.move(5, 5);
    await expect(page.getByText('Saved to drafts.')).toBeHidden({ timeout: 7000 });
    const error = page.locator('[role=alert]').filter({ hasText: "Couldn't post" });
    await expect(error).toBeVisible();
    await expect(error).toHaveCSS('color', 'rgb(185, 28, 28)');
    await page.getByRole('button', { name: 'Dismiss notification' }).click();
    await expect(error).toBeHidden();
  });
});

for (const [label, viewport, mobile] of [['desktop', DESKTOP, false], ['phone', PHONE, true]]) {
  test(`visible focus ring on every ${label} header and tab-bar control`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await asCitizen(page);
    await open(page, '/feed/for-you');
    const seen = new Map();
    for (let i = 0; i < 60; i++) {
      await page.keyboard.press('Tab');
      const info = await page.evaluate(() => {
        const el = document.activeElement;
        if (!el || el === document.body) return null;
        if (!el.closest('header, nav[aria-label=Primary], [role=tablist]')) return null;
        const cs = getComputedStyle(el);
        return { name: (el.getAttribute('aria-label') || el.textContent || el.tagName).trim().slice(0, 30), outline: `${cs.outlineStyle} ${cs.outlineWidth}` };
      });
      if (info) seen.set(info.name, info.outline);
    }
    expect(seen.size).toBeGreaterThan(mobile ? 8 : 7);
    for (const [name, outline] of seen) expect(outline, name).toBe('solid 2px');
  });
}

test('videos over 50 MB are refused with a message', async ({ page }, testInfo) => {
  await page.setViewportSize(DESKTOP);
  await asCitizen(page);
  await open(page, '/write');
  // Playwright cannot pass buffers over 50 MB inline, so write a sparse file.
  const fs = await import('node:fs/promises');
  const file = testInfo.outputPath('big.mp4');
  const handle = await fs.open(file, 'w');
  await handle.truncate(51 * 1024 * 1024);
  await handle.close();
  await page.locator('input[type=file]').first().setInputFiles(file);
  await expect(page.getByText(/Videos must be under 50 MB/)).toBeVisible();
  await expect(page.getByText('0/10')).toBeVisible();
});
