import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { DESKTOP, PHONE, asCitizen, open } from './helpers.js';

const ROUTES = ['/feed/for-you', '/feedbox', '/lgu', '/track', '/write', '/notifications', '/profile', '/profile/settings', '/post/demo-1', '/search?q=street'];

for (const [label, viewport] of [['desktop', DESKTOP], ['phone', PHONE]]) {
  test(`no serious or critical axe violations (${label})`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize(viewport);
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
