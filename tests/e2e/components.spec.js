import { test, expect } from '@playwright/test';
import { DESKTOP, PHONE, asCitizen, open } from './helpers.js';

test.describe('combobox (WAI-ARIA pattern)', () => {
  test.use({ viewport: DESKTOP });
  test.beforeEach(async ({ page }) => asCitizen(page));

  test('typeable: filter, arrow, Enter commits; typing alone never commits', async ({ page }) => {
    await open(page, '/write');
    const box = page.getByRole('combobox', { name: 'Select service category' });
    await box.click();
    await expect(box).toHaveAttribute('aria-expanded', 'true');
    await box.fill('heal');
    const options = page.getByRole('option');
    await expect(options.first()).toBeVisible();
    await page.keyboard.press('ArrowDown');
    await expect(box).toHaveAttribute('aria-activedescendant', /option/);
    await page.keyboard.press('Enter');
    await expect(box).toHaveAttribute('aria-expanded', 'false');
    const chosen = await box.inputValue();
    expect(chosen.toLowerCase()).toContain('heal');

    // Typing without choosing, then leaving, restores the last chosen value.
    await box.fill('zzz');
    await expect(page.getByText('No matches found')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(box).toHaveValue(chosen);
  });

  test('select-only: Enter opens, arrows move, Enter chooses, Escape closes', async ({ page }) => {
    await open(page, '/lgu');
    const box = page.getByRole('combobox', { name: 'Filter time range' });
    await box.focus();
    await page.keyboard.press('Enter');
    await expect(box).toHaveAttribute('aria-expanded', 'true');
    const listbox = page.getByRole('listbox');
    await expect(listbox).toBeVisible();
    await page.keyboard.press('End');
    const lastLabel = (await listbox.getByRole('option').last().textContent()).trim();
    await page.keyboard.press('Enter');
    await expect(box).toHaveAttribute('aria-expanded', 'false');
    await expect(box).toContainText(lastLabel);
    await page.keyboard.press('Enter');
    await page.keyboard.press('Escape');
    await expect(box).toHaveAttribute('aria-expanded', 'false');
    await expect(box).toBeFocused();
  });
});

test.describe('touch targets', () => {
  test.use({ viewport: PHONE, isMobile: true, hasTouch: true });

  test('feed card actions and header controls are at least 44px on touch screens', async ({ page }) => {
    await asCitizen(page);
    await open(page, '/feed/for-you');
    const small = await page.evaluate(() => {
      const targets = [
        ...document.querySelectorAll('article [role=toolbar] button, header button, nav[aria-label=Primary] button'),
      ].filter((el) => el.getBoundingClientRect().width > 0);
      return targets
        .map((el) => ({ name: (el.getAttribute('aria-label') || el.textContent).trim().slice(0, 30), ...el.getBoundingClientRect().toJSON() }))
        .filter((r) => r.width < 44 || r.height < 44)
        .map((r) => `${r.name} ${Math.round(r.width)}x${Math.round(r.height)}`);
    });
    expect(small).toEqual([]);
  });
});
