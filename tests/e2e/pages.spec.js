import { test, expect } from '@playwright/test';
import { asCitizen, open, DESKTOP, PHONE, expectNoHorizontalOverflow } from './helpers.js';

// Phase 5 page specs (design-audit §11.3).

test.describe('feed', () => {
  test.use({ viewport: DESKTOP });

  test('feed views are a visible segmented control, not a header menu', async ({ page }) => {
    await asCitizen(page);
    await open(page, '/feed/for-you');
    const tabs = page.getByRole('tablist', { name: 'Feed' });
    await expect(tabs.getByRole('tab')).toHaveText(['For you', 'Following', 'Your barangay']);
    await expect(tabs.getByRole('tab', { name: 'For you' })).toHaveAttribute('data-state', 'active');
    await expect(page.locator('header').getByRole('button', { name: 'Feed', exact: true })).toHaveAttribute('aria-current', 'page');
    await tabs.getByRole('tab', { name: 'Following' }).click();
    await expect(page).toHaveURL(/\/feed\/following$/);
  });

  test('the feed ends with a caught-up message', async ({ page }) => {
    await asCitizen(page);
    await open(page, '/feed/for-you');
    await expect(page.getByText("You're all caught up.")).toBeVisible();
  });
});

test.describe('guest landing', () => {
  test.use({ viewport: PHONE });

  test('first visit shows a slim banner that can be dismissed for good', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('citisense:demo-data', '1'));
    await open(page, '/feed/for-you');
    const banner = page.getByRole('region', { name: 'Welcome' });
    await expect(banner).toContainText('See what Urdaneta is raising.');
    await expect(banner.getByRole('button')).toHaveText(['Sign up', 'Log in', 'Not now']);
    await expectNoHorizontalOverflow(page);
    await banner.getByRole('button', { name: 'Not now' }).click();
    await expect(banner).toBeHidden();
    await open(page, '/feed/for-you');
    await expect(page.getByRole('region', { name: 'Welcome' })).toBeHidden();
  });
});

test.describe('post page', () => {
  test.beforeEach(async ({ page }) => asCitizen(page));

  test('official response is pinned in its own section, above the discussion', async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await open(page, '/post/demo-2');
    const official = page.getByRole('region', { name: 'Official response' });
    await expect(official).toContainText('General Services Office');
    const discussion = page.getByRole('region', { name: /^Discussion/ });
    await expect(discussion).not.toContainText('General Services Office');
    await expect(discussion.getByRole('tab')).toHaveText(['Popular', 'Recent']);
    expect((await official.boundingBox()).y).toBeLessThan((await discussion.boundingBox()).y);
  });

  test('without a response it says so, with the reply deadline', async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await open(page, '/post/demo-1');
    await expect(page.getByRole('region', { name: 'Official response' }))
      .toContainText(/No official response yet\. Reply due in \d+ (hour|day)s?\./);
  });

  test('composer stays in view above the tab bar on phones', async ({ page }) => {
    await page.setViewportSize(PHONE);
    await open(page, '/post/demo-1');
    const composer = page.getByRole('textbox', { name: 'Add to the discussion' });
    const box = await composer.boundingBox();
    const tabBarTop = (await page.locator('nav[aria-label=Primary]:visible').boundingBox()).y;
    expect(box.y + box.height).toBeLessThanOrEqual(tabBarTop);
    expect(box.y).toBeGreaterThan(0);
    await expectNoHorizontalOverflow(page);
  });
});

test.describe('write', () => {
  test.beforeEach(async ({ page }) => asCitizen(page));

  test('Post with missing details shows inline errors and focuses the first one', async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await open(page, '/write');
    await page.getByRole('button', { name: 'Post', exact: true }).click();
    await expect(page.getByText('Choose at least one type.')).toBeVisible();
    await expect(page.getByText('Describe what happened, so staff know what to look at.')).toBeVisible();
    await expect(page.getByText('Choose where this happened, so the right office gets it.')).toBeVisible();
    await expect(page.getByText('Choose the service this is about.')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Complaint' })).toBeFocused();
    // Errors clear as soon as the field is fixed.
    await page.getByRole('button', { name: 'Complaint' }).click();
    await expect(page.getByText('Choose at least one type.')).toBeHidden();
    const body = page.getByRole('textbox', { name: 'What happened?' });
    await expect(body).toHaveAttribute('aria-invalid', 'true');
    await body.fill('The drainage on Rizal Street is blocked.');
    await expect(body).not.toHaveAttribute('aria-invalid', 'true');
  });

  test('actions stay reachable at the bottom on phones', async ({ page }) => {
    await page.setViewportSize(PHONE);
    await open(page, '/write');
    const post = page.getByRole('button', { name: 'Post', exact: true });
    const box = await post.boundingBox();
    expect(box.y + box.height).toBeLessThanOrEqual(PHONE.height);
    await expect(page.getByRole('button', { name: 'Save draft' })).toBeInViewport();
    await expectNoHorizontalOverflow(page);
  });
});

test.describe('track', () => {
  test.beforeEach(async ({ page }) => asCitizen(page));

  test('status filter lists every status with counts and filters the cards', async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await open(page, '/track');
    const filter = page.getByRole('tablist', { name: 'Status' });
    await expect(filter.getByRole('tab')).toHaveText([/^All/, /^Under review/, /^Verified/, /^In progress/, /^On hold/, /^Resolved/, /^Dismissed/]);
    await expect(page.locator('article')).toHaveCount(4);
    await filter.getByRole('tab', { name: /^Verified/ }).click();
    await expect(page.locator('article')).toHaveCount(2);
    await filter.getByRole('tab', { name: /^Resolved/ }).click();
    await expect(page.locator('article')).toHaveCount(1);
    await filter.getByRole('tab', { name: /^Dismissed/ }).click();
    await expect(page.getByText('No posts dismissed')).toBeVisible();
  });

  test('on phones the filter scrolls sideways instead of widening the page', async ({ page }) => {
    await page.setViewportSize(PHONE);
    await open(page, '/track');
    const list = page.getByRole('tablist', { name: 'Status' });
    expect(await list.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
    await expectNoHorizontalOverflow(page);
  });
});

test.describe('explore', () => {
  test.use({ viewport: DESKTOP });
  test.beforeEach(async ({ page }) => asCitizen(page));

  test('old feedbox links land on Explore', async ({ page }) => {
    await open(page, '/feedbox?tab=type');
    await expect(page).toHaveURL(/\/explore\?tab=type$/);
    await expect(page.getByRole('tablist', { name: 'Group by' }).getByRole('tab', { name: 'Type' })).toHaveAttribute('data-state', 'active');
  });

  test('search, city pulse, city performance and a grouped list', async ({ page }) => {
    await open(page, '/explore');
    await expect(page.getByRole('heading', { level: 1, name: 'Explore' })).toBeVisible();
    await expect(page.getByRole('search').getByRole('textbox', { name: 'Search posts and people' })).toBeVisible();
    await expect(page.getByRole('region', { name: 'City pulse' })).toContainText('City Mood');
    await expect(page.getByRole('tablist', { name: 'Group by' }).getByRole('tab')).toHaveText(['Category', 'Location', 'Type', 'Status']);

    // A list, busiest first; empty groups fold into one line.
    const rows = page.getByRole('region', { name: 'Browse posts' }).getByRole('listitem');
    await expect(rows).toHaveText([/^Infrastructure2 posts · 37 raises/, /^Environment1 post · 8 raises/, /^Health1 post · 6 raises/]);
    const folded = page.getByRole('button', { name: '9 categories have no posts yet' });
    await expect(folded).toHaveAttribute('aria-expanded', 'false');
    await folded.click();
    await expect(page.getByText(/Agriculture, /)).toBeVisible();

    await rows.first().getByRole('button').click();
    await expect(page).toHaveURL(/category=Infrastructure/);
    await expect(page.getByRole('heading', { level: 1, name: 'Infrastructure' })).toBeVisible();
    await expect(page.locator('article')).toHaveCount(2);
    await page.getByRole('button', { name: 'All categories' }).click();
    await expect(page).toHaveURL(/\/explore\?tab=service$/);
  });

  test('search from Explore opens results', async ({ page }) => {
    await open(page, '/explore');
    const box = page.getByRole('search').getByRole('textbox');
    await box.fill('street');
    await box.press('Enter');
    await expect(page).toHaveURL(/\/search\?q=street/);
  });
});

test.describe('search results', () => {
  test.use({ viewport: PHONE });
  test.beforeEach(async ({ page }) => asCitizen(page));

  test('count, highlighted terms and reachable filters on phones', async ({ page }) => {
    await open(page, '/search?q=street');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Results for “street”');
    await expect(page.getByRole('status').filter({ hasText: 'for “street”' })).toHaveText('1 post for “street”');
    await expect(page.locator('article mark').first()).toHaveText(/street/i);
    await page.getByRole('button', { name: /^Filters/ }).click();
    await expect(page.getByRole('combobox', { name: 'Type' })).toBeVisible();
    await expectNoHorizontalOverflow(page);
  });

  test('filters show as chips that remove one at a time; no results offers to post', async ({ page }) => {
    await open(page, '/search?q=zzz&type=complaint');
    await expect(page.getByRole('button', { name: /^Filters \(1\)/ })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Nobody has raised this yet' })).toBeHidden();
    await expect(page.getByText('Nobody has raised this yet')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Post about it' })).toBeVisible();
    await page.getByRole('button', { name: 'Remove filter: Complaint' }).click();
    await expect(page).toHaveURL(/\/search\?q=zzz$/);
  });
});

test.describe('city performance', () => {
  test.use({ viewport: DESKTOP });
  test.beforeEach(async ({ page }) => asCitizen(page));

  test('KPIs say when there is not enough data; charts carry labelled legends', async ({ page }) => {
    await open(page, '/lgu');
    await expect(page).toHaveTitle('City performance · CitiSense');
    const kpis = page.getByRole('region', { name: 'Key figures' }).getByRole('article');
    await expect(kpis).toHaveCount(4);
    // Measured from recorded updates only; never an estimate.
    await expect(kpis.filter({ hasText: 'Average reply time' })).toContainText('1d');
    await expect(kpis.filter({ hasText: 'Resolution rate' })).toContainText('100%');
    await expect(kpis.filter({ hasText: 'Satisfaction' })).toContainText('Not enough data yet');
    const review = page.getByRole('article').filter({ hasText: 'Complaint review' });
    await expect(review.getByRole('img')).toHaveAttribute('aria-label', /Verified 1 \(50%\), Under review 1 \(50%\)/);
    await expect(review.getByRole('listitem')).toHaveText([/^Verified1 · 50%/, /^Under review1 · 50%/, /^Dismissed0 · 0%/]);
  });
});

test.describe('you', () => {
  test.use({ viewport: PHONE });
  test.beforeEach(async ({ page }) => asCitizen(page));

  test('profile sections are a segmented control; settings is its own page', async ({ page }) => {
    await open(page, '/profile');
    await expect(page.getByRole('tablist', { name: 'Profile' }).getByRole('tab')).toHaveText(['Posts', 'Saved', 'Drafts', 'Activity']);
    await page.getByRole('tab', { name: 'Drafts' }).click();
    await expect(page).toHaveURL(/\/profile\/drafts$/);
    await page.getByRole('button', { name: 'Settings', exact: true }).click();
    await expect(page).toHaveURL(/\/profile\/settings$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Settings' })).toBeVisible();
    await expect(page.getByRole('tablist', { name: 'Profile' })).toHaveCount(0);
    await expectNoHorizontalOverflow(page);
  });

  test('log out lives in Settings and asks first', async ({ page }) => {
    await open(page, '/profile/settings');
    await page.getByRole('button', { name: 'Log out' }).click();
    const dialog = page.getByRole('alertdialog', { name: 'Log out of CitiSense?' });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeFocused();
    await dialog.getByRole('button', { name: 'Cancel' }).click();
    await expect(dialog).toBeHidden();
  });
});

test.describe('notifications', () => {
  test.use({ viewport: PHONE });
  test.beforeEach(async ({ page }) => asCitizen(page));

  test('all/unread control, type select, rows with an unread marker', async ({ page }) => {
    await open(page, '/notifications');
    await expect(page.getByRole('heading', { level: 1, name: 'Notifications' })).toBeVisible();
    await expect(page.getByRole('listitem')).toHaveCount(4);
    await page.getByRole('tab', { name: /^Unread/ }).click();
    await expect(page.getByRole('listitem')).toHaveCount(2);
    await expect(page.getByRole('listitem').first()).toContainText('Unread');
    await page.getByRole('combobox', { name: 'Type of activity' }).selectOption('raises');
    await expect(page.getByRole('listitem')).toHaveCount(1);
    await page.getByRole('combobox', { name: 'Type of activity' }).selectOption('react');
    await expect(page.getByText('Nothing here')).toBeVisible();
    await expectNoHorizontalOverflow(page);
  });
});
