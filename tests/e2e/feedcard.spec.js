import { test, expect } from '@playwright/test';
import { PHONE, SMALL_PHONE, DESKTOP, asCitizen, open, dialogs } from './helpers.js';

// Phase 4 acceptance (design-audit §11.2, §13.1).

// A post by the signed-in demo citizen, still under review, so it can be edited and deleted.
const OWN_POST = {
  id: 'demo-own',
  content: 'Garbage has not been collected on Rizal Street for two weeks.',
  service: 'Waste Management',
  location: 'Rizal Street',
  barangay: 'Poblacion',
  type: 'complaint',
  created_at: new Date(Date.now() - 3_600_000).toISOString(),
  user_id: 'demo-citizen',
  profiles: { username: 'demo_citizen', avatar: '/avatars/avatar_1.png' },
  raises_count: 0,
};

async function withOwnPost(page) {
  await page.addInitScript((post) => {
    const key = 'citisense-demo-posts-v1';
    const list = JSON.parse(localStorage.getItem(key) || '[]');
    if (!list.some((row) => row.id === post.id)) {
      localStorage.setItem(key, JSON.stringify([post, ...list]));
    }
  }, OWN_POST);
}

test.beforeEach(async ({ page }) => asCitizen(page));

for (const viewport of [SMALL_PHONE, PHONE]) {
  test(`card layout at ${viewport.width}px: one-line byline, 44 px actions`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await open(page, '/feed/for-you');
    const cards = page.locator('article');
    await expect(cards.first()).toBeVisible();

    const rows = await cards.evaluateAll((articles) => articles.map((article) => {
      const meta = article.querySelector('header [class*=meta]');
      return {
        metaHeight: meta.getBoundingClientRect().height,
        metaLineHeight: parseFloat(getComputedStyle(meta).lineHeight),
        actions: [...article.querySelectorAll('[role=toolbar] button')].map((button) => {
          const box = button.getBoundingClientRect();
          return { name: button.textContent || button.getAttribute('aria-label'), width: box.width, height: box.height };
        }),
        toolbarOverflow: article.querySelector('[role=toolbar]').scrollWidth - article.querySelector('[role=toolbar]').clientWidth,
      };
    }));

    for (const row of rows) {
      expect(row.metaHeight, 'barangay · time stays on one line').toBeLessThanOrEqual(row.metaLineHeight + 1);
      expect(row.toolbarOverflow).toBeLessThanOrEqual(0);
      for (const action of row.actions) {
        expect(action.height, `${action.name} height`).toBeGreaterThanOrEqual(44);
        expect(action.width, `${action.name} width`).toBeGreaterThanOrEqual(44);
      }
    }
  });
}

test('raise responds optimistically in under 100 ms', async ({ page }) => {
  await page.setViewportSize(PHONE);
  await open(page, '/feed/for-you');
  const result = await page.locator('article').first().evaluate(async (article) => {
    const button = [...article.querySelectorAll('[role=toolbar] button')].find((b) => b.textContent.startsWith('Raise'));
    const before = button.textContent;
    const start = performance.now();
    button.click();
    // Wait until React has painted the change.
    while (button.getAttribute('aria-pressed') !== 'true' && performance.now() - start < 1000) {
      await new Promise((resolve) => requestAnimationFrame(resolve));
    }
    return { elapsed: performance.now() - start, before, after: button.textContent };
  });
  expect(result.elapsed).toBeLessThan(100);
  expect(result.after).not.toBe(result.before);
});

test('zero counts show the label, not a 0', async ({ page }) => {
  await withOwnPost(page);
  await open(page, '/feed/for-you');
  const card = page.locator('article', { hasText: OWN_POST.content });
  await expect(card.getByRole('button', { name: 'Raise', exact: true })).toBeVisible();
  await expect(card.locator('[role=toolbar]')).not.toContainText('0');
});

test('status track shows the reply deadline', async ({ page }) => {
  await withOwnPost(page);
  await open(page, '/feed/for-you');
  const card = page.locator('article', { hasText: OWN_POST.content });
  await expect(card.getByRole('button', { name: /Status: Under review\s*,\s*Reply due in 3 days\s*,\s*step 1 of 4/ })).toBeVisible();
});

test('report lives in the overflow menu', async ({ page }) => {
  await page.setViewportSize(DESKTOP);
  await open(page, '/feed/for-you');
  const card = page.locator('article').first();
  await expect(card.getByRole('button', { name: /report/i })).toHaveCount(0);
  await card.getByRole('button', { name: 'More actions' }).click();
  await expect(page.getByRole('menuitem', { name: 'Report feedback' })).toBeVisible();
  await expect(page.getByRole('menuitem', { name: 'Copy link' })).toBeVisible();
  await expect(page.getByRole('menuitem', { name: 'Delete' })).toHaveCount(0);
});

test('delete removes the card without reloading the page', async ({ page }) => {
  await withOwnPost(page);
  await open(page, '/feed/for-you');
  await page.evaluate(() => { window.__noReload = true; });
  const card = page.locator('article', { hasText: OWN_POST.content });
  const countBefore = await page.locator('article').count();

  await card.getByRole('button', { name: 'More actions' }).click();
  await page.getByRole('menuitem', { name: 'Delete' }).click();
  const confirm = page.getByRole('alertdialog', { name: 'Delete this feedback?' });
  await expect(confirm).toBeVisible();
  await confirm.getByRole('button', { name: 'Delete' }).click();

  await expect(dialogs(page)).toHaveCount(0);
  await expect(card).toHaveCount(0);
  await expect(page.locator('article')).toHaveCount(countBefore - 1);
  await expect(page.getByText('Feedback deleted.')).toBeVisible();
  expect(await page.evaluate(() => window.__noReload)).toBe(true);
});

test('write form warns about personal details without blocking', async ({ page }) => {
  await open(page, '/write');
  const body = page.getByRole('textbox', { name: 'What happened?' });
  await body.fill('Call me at 0917 123 4567 about the flooding.');
  await expect(page.getByRole('status').filter({ hasText: 'phone number' })).toBeVisible();
  await body.fill('The drainage on Rizal Street is blocked.');
  await expect(page.getByRole('status').filter({ hasText: 'phone number' })).toHaveCount(0);
});
