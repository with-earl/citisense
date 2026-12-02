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
    await open(page, '/feedbox');
    await expect(page).not.toHaveURL(/\/feedbox$/);
    await expect(dialogs(page)).toHaveCount(1);
  });

  test('policies are readable outside sign-up', async ({ page }) => {
    await open(page, '/agreement');
    await expect(page).toHaveURL(/\/agreement$/);
    await expect(page.getByRole('heading', { name: 'Privacy Policy and User Agreement' })).toBeVisible();
  });
});

test.describe('phone navigation', () => {
  test.use({ viewport: PHONE, isMobile: true, hasTouch: true });
  test.beforeEach(async ({ page }) => asCitizen(page));

  test('bottom tab bar reaches every primary destination', async ({ page }) => {
    await open(page, '/feed/for-you');
    const tabs = page.locator('nav[aria-label=Primary] button');
    await expect(tabs).toHaveText(['Feed', 'Feedbox', 'LGU', 'Track', 'You']);
    await expect(page.locator('nav[aria-label=Primary] [aria-current=page]')).toHaveText('Feed');

    for (const [tab, path, title] of [
      ['Feedbox', '/feedbox', 'Feedbox · CitiSense'],
      ['LGU', '/lgu', 'LGU Performance · CitiSense'],
      ['Track', '/track', 'Track · CitiSense'],
      ['You', '/profile', 'Your profile · CitiSense'],
    ]) {
      await page.locator('nav[aria-label=Primary]').getByRole('button', { name: tab, exact: true }).click();
      await expect(page).toHaveURL(new RegExp(`${path}$`));
      await expect(page).toHaveTitle(title);
    }
  });

  test('top bar: search, write and notifications', async ({ page }) => {
    await open(page, '/feed/for-you');
    for (const name of ['Search', 'Write feedback', 'Notifications']) {
      await expect(page.getByRole('button', { name, exact: true }).first()).toBeVisible();
    }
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
    await page.locator('nav[aria-label=Primary]').getByRole('button', { name: 'Feed', exact: true }).click();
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
    await open(page, '/feedbox');
    await page.getByRole('button', { name: 'Feedbox', exact: true }).click();
    await page.waitForTimeout(1000);
    await expect(page.locator('[role=status][aria-label=Loading]')).toHaveCount(0);
    await page.getByRole('button', { name: 'LGU Performance', exact: true }).click();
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
      ['/feedbox', 'Feedbox · CitiSense'],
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
    await expect(page.getByText(/commend the city maintenance team/)).toBeVisible();
    await open(page, '/post/demo-999');
    await expect(page.getByText('Post not found.')).toBeVisible();
  });
});
