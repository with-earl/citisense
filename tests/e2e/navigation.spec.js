import { test, expect } from '@playwright/test';
import { PHONE, DESKTOP, asCitizen, open, dialogs } from './helpers.js';

test.describe('guest', () => {
  test.use({ viewport: PHONE, isMobile: true, hasTouch: true });

  test('lands on the feed without an auth dialog, and can still log in', async ({ page }) => {
    await open(page, '/');
    await expect(dialogs(page)).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Log in' }).first()).toBeVisible();
  });

  test('unknown URL shows the 404 page, not a redirect', async ({ page }) => {
    await open(page, '/does-not-exist');
    await expect(page.getByText('Page not found')).toBeVisible();
    await expect(page).toHaveTitle('Page not found · CitiSense');
    await expect(page).toHaveURL(/\/does-not-exist$/);
    await expect(dialogs(page)).toHaveCount(0);
  });

  test('member-only URL redirects and asks to sign in', async ({ page }) => {
    await open(page, '/explore');
    await expect(page).not.toHaveURL(/\/explore$/);
    await expect(dialogs(page)).toHaveCount(1);
  });

  test('policies are readable outside sign-up', async ({ page }) => {
    await open(page, '/agreement');
    await expect(page).toHaveURL(/\/agreement$/);
    await expect(page.getByRole('heading', { name: 'Privacy policy and user agreement' })).toBeVisible();
  });
});

test.describe('phone navigation', () => {
  test.use({ viewport: PHONE, isMobile: true, hasTouch: true });
  test.beforeEach(async ({ page }) => asCitizen(page));

  test('bottom tab bar reaches every primary destination', async ({ page }) => {
    await open(page, '/feed/for-you');
    const tabs = page.locator('nav[aria-label=Primary]:visible button');
    await expect(tabs).toHaveText(['Feed', 'Explore', 'Track', /Alerts/, 'You']);
    await expect(page.locator('nav[aria-label=Primary]:visible [aria-current=page]')).toHaveText('Feed');

    for (const [tab, path, title] of [
      ['Explore', '/explore', 'Explore · CitiSense'],
      ['Track', '/track', 'Track · CitiSense'],
      [/^Alerts/, '/notifications', 'Notifications · CitiSense'],
      ['You', '/profile', 'Your profile · CitiSense'],
    ]) {
      await page.locator('nav[aria-label=Primary]:visible').getByRole('button', { name: tab, exact: typeof tab === 'string' }).click();
      await expect(page).toHaveURL(new RegExp(`${path}$`));
      await expect(page).toHaveTitle(title);
    }
  });

  test('top bar: search and write; alerts live in the tab bar', async ({ page }) => {
    await open(page, '/feed/for-you');
    for (const name of ['Search', 'Write feedback']) {
      await expect(page.getByRole('button', { name, exact: true }).first()).toBeVisible();
    }
    await expect(page.locator('header').getByRole('button', { name: /^Notifications/ })).toBeHidden();
    await page.getByRole('button', { name: 'Search', exact: true }).first().click();
    await expect(page).toHaveURL(/\/search/);
    const input = page.locator('header input');
    await expect(input).toBeFocused();
    await expect(input).toHaveCSS('font-size', '16px'); // iOS does not zoom at 16px
    await input.fill('street');
    await input.press('Enter');
    await expect(page).toHaveURL(/q=street/);
    await expect(page).toHaveTitle('Search · CitiSense');
  });

  test('tapping the current tab does nothing harmful', async ({ page }) => {
    await open(page, '/feed/for-you');
    await page.locator('nav[aria-label=Primary]:visible').getByRole('button', { name: 'Feed', exact: true }).click();
    await page.waitForTimeout(1000);
    await expect(page).toHaveURL(/\/feed\/for-you$/);
    await expect(page.locator('[role=progressbar][aria-label="Loading page"]')).toHaveCount(0);
    await expect(page.locator('[role=status][aria-label=Loading]')).toHaveCount(0);
  });

  test('feed sub-tabs show the active one', async ({ page }) => {
    await open(page, '/feed/for-you');
    await expect(page.getByRole('tab', { name: 'Following' })).toBeVisible();
    await expect(page.locator('[role=tab][data-state=active]')).toHaveCSS('color', 'rgb(29, 78, 216)');
  });
});

test.describe('desktop navigation', () => {
  test.use({ viewport: DESKTOP });
  test.beforeEach(async ({ page }) => asCitizen(page));

  test('same-route click and navigation never show a full-screen splash', async ({ page }) => {
    await open(page, '/explore');
    await page.locator('header').getByRole('button', { name: 'Explore', exact: true }).click();
    await page.waitForTimeout(1000);
    await expect(page.locator('[role=status][aria-label=Loading]')).toHaveCount(0);
    await page.getByRole('button', { name: /City performance/ }).click();
    await expect(page.locator('[role=status][aria-label=Loading]')).toHaveCount(0);
    await expect(page).toHaveURL(/\/lgu$/);
  });

  test('footer links point at real documents', async ({ page, request }) => {
    await open(page, '/feed/for-you');
    const hrefs = await page.locator('aside footer a').evaluateAll((links) => links.map((a) => a.getAttribute('href')));
    expect(hrefs).toEqual(['/agreement?tab=privacy', '/agreement', '/citizen-charter.pdf']);
    expect((await request.get('/citizen-charter.pdf')).status()).toBe(200);
  });

  test('every route has its own title', async ({ page }) => {
    for (const [path, title] of [
      ['/feed/for-you', 'Feed · CitiSense'],
      ['/explore', 'Explore · CitiSense'],
      ['/notifications', 'Notifications · CitiSense'],
      ['/write', 'Write feedback · CitiSense'],
      ['/profile/settings', 'Settings and support · CitiSense'],
      ['/profile/citizen_jane', '@citizen_jane · CitiSense'],
      ['/feed/following', 'Following · CitiSense'],
      ['/post/demo-1', 'Post · CitiSense'],
    ]) {
      await open(page, path);
      await expect(page).toHaveTitle(title);
    }
  });

  test('direct links to a post load it by id', async ({ page }) => {
    await open(page, '/post/demo-3');
    await expect(page.locator('article').getByText(/commend the city maintenance team/)).toBeVisible();
    await open(page, '/post/demo-999');
    await expect(page.getByText('Post not found.')).toBeVisible();
  });
});

for (const width of [834, 1024]) {
  test.describe(`tablet navigation at ${width}px`, () => {
    test.use({ viewport: { width, height: 1100 }, hasTouch: true });
    test.beforeEach(async ({ page }) => asCitizen(page));

    test('rail holds Write and every destination; header is not crowded', async ({ page }) => {
      await open(page, '/feed/for-you');
      const rail = page.locator('nav[aria-label=Primary]:visible');
      await expect(rail.getByRole('button')).toHaveText(['Write', 'Feed', 'Explore', 'Track', /Alerts/, 'You']);
      await expect(rail.locator('[aria-current=page]')).toHaveText('Feed');
      // Header keeps search, notifications and the profile menu only.
      await expect(page.locator('header').getByRole('button', { name: 'Explore', exact: true })).toBeHidden();
      await expect(page.locator('header').getByRole('button', { name: 'Track', exact: true })).toBeHidden();
      await expect(page.locator('header input')).toBeVisible();
      // Feed sub-tabs replace the header's Feed menu.
      await expect(page.getByRole('tab', { name: 'Following' })).toBeVisible();
      // Content starts to the right of the rail.
      const railRight = (await rail.boundingBox()).x + (await rail.boundingBox()).width;
      const cardLeft = (await page.locator('article').first().boundingBox()).x;
      expect(cardLeft).toBeGreaterThanOrEqual(railRight);

      await rail.getByRole('button', { name: 'Track', exact: true }).click();
      await expect(page).toHaveURL(/\/track$/);
      await rail.getByRole('button', { name: 'Write', exact: true }).click();
      await expect(page).toHaveURL(/\/write$/);
    });

    test('rail is keyboard operable', async ({ page }) => {
      await open(page, '/feed/for-you');
      const explore = page.locator('nav[aria-label=Primary]:visible').getByRole('button', { name: 'Explore', exact: true });
      await explore.focus();
      await expect(explore).toHaveCSS('outline-style', 'solid');
      await page.keyboard.press('Enter');
      await expect(page).toHaveURL(/\/explore$/);
    });
  });
}

test.describe('wide screens', () => {
  test.use({ viewport: { width: 1920, height: 1080 } });

  test('content stays in a centred 1200px column', async ({ page }) => {
    await asCitizen(page);
    await open(page, '/feed/for-you');
    const { left, right, pageWidth } = await page.evaluate(() => {
      // The shell grid that holds the feed column and the aside.
      const grid = document.querySelector('main').parentElement.parentElement;
      const r = grid.getBoundingClientRect();
      const cs = getComputedStyle(grid);
      return { left: r.left + parseFloat(cs.paddingLeft), right: r.right - parseFloat(cs.paddingRight), pageWidth: document.body.getBoundingClientRect().width };
    });
    expect(right - left).toBeLessThanOrEqual(1200);
    expect(Math.abs(left - (pageWidth - right))).toBeLessThanOrEqual(2);
  });
});
