import { test, expect } from '@playwright/test';

// Phase 7 (design-audit §12.21, §12.22): every main page on each device and browser
// in the matrix, with the Urdaneta mock dataset. Emulated devices, not real phones,
// and no screen reader: this checks structure, not what VoiceOver actually says.

const ROUTES = [
  '/feed/for-you',
  '/post/demo-m08',
  '/write',
  '/track',
  '/explore',
  '/search?q=bagsakan',
  '/lgu',
  '/notifications',
  '/profile',
  '/profile/settings',
  '/profile/bong.agustin',
  '/agreement',
];

async function asResident(page) {
  await page.addInitScript(() => {
    localStorage.setItem('citisense:demo-session', '1');
    localStorage.setItem('citisense:demo-data', 'mock');
  });
}

for (const route of ROUTES) {
  test(`${route}: loads cleanly, fits the screen, one h1 and a main landmark`, async ({ page }) => {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await asResident(page);
    await page.goto(route, { waitUntil: 'networkidle' });
    await page.waitForTimeout(800);

    expect(errors, 'uncaught errors').toEqual([]);
    await expect(page.getByText('Something went wrong')).toHaveCount(0);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, 'page wider than the screen').toBeLessThanOrEqual(0);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('main')).toHaveCount(1);
  });
}

test('the core loop works: read the feed, open a post, raise it', async ({ page }) => {
  await asResident(page);
  await page.goto('/feed/for-you', { waitUntil: 'networkidle' });
  const card = page.locator('article').first();
  await expect(card).toBeVisible();
  const raise = card.getByRole('button', { name: /^Raise/ });
  await raise.click();
  await expect(raise).toHaveAttribute('aria-pressed', 'true');
  await page.goto('/post/demo-m08', { waitUntil: 'networkidle' });
  await expect(page.getByRole('region', { name: 'Official response' })).toContainText('Caviganan');
});

test('"Skip to content" is the first stop and moves focus to the page', async ({ page, browserName, isMobile }) => {
  // Safari and touch devices do not move focus to links with Tab by default.
  test.skip(browserName === 'webkit' || isMobile, 'Tab does not reach links here by default');
  await asResident(page);
  await page.goto('/feed/for-you', { waitUntil: 'networkidle' });
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Skip to content' });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press('Enter');
  await expect(page.locator('#main-content')).toBeFocused();
});
