import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { DESKTOP, PHONE, asCitizen, open } from './helpers.js';

const ROUTES = ['/feed/for-you', '/explore', '/lgu', '/track', '/write', '/notifications', '/profile', '/profile/settings', '/post/demo-1', '/search?q=street'];

// Dark runs through "Same as device" with a dark system setting, so it also covers the boot script.
for (const [label, viewport, colorScheme] of [['desktop', DESKTOP, 'light'], ['phone', PHONE, 'light'], ['dark desktop', DESKTOP, 'dark'], ['dark phone', PHONE, 'dark']]) {
  test(`no serious or critical axe violations (${label})`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize(viewport);
    await page.emulateMedia({ colorScheme });
    await asCitizen(page);
    const problems = [];
    for (const route of ROUTES) {
      await open(page, route);
      const { violations } = await new AxeBuilder({ page }).analyze();
      for (const v of violations.filter((x) => x.impact === 'serious' || x.impact === 'critical')) {
        problems.push(`${route}: ${v.id} (${v.nodes.length}) ${v.nodes[0]?.target?.join(' ')}`);
      }
    }
    expect(problems).toEqual([]);
  });
}
