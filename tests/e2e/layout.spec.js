import { test, expect } from '@playwright/test';
import { SMALL_PHONE, PHONE, TABLET, DESKTOP, asCitizen, open, expectNoHorizontalOverflow } from './helpers.js';

const ROUTES = ['/feed/for-you', '/feedbox', '/lgu', '/track', '/write', '/search?q=street', '/notifications', '/profile', '/profile/settings', '/post/demo-1'];

for (const [label, viewport] of [['360', SMALL_PHONE], ['390', PHONE], ['834', TABLET], ['1440', DESKTOP]]) {
  test.describe(`layout at ${label}px`, () => {
    test.use({ viewport, isMobile: viewport.width < 768, hasTouch: viewport.width < 1024 });
    test.beforeEach(async ({ page }) => asCitizen(page));

    test('no page is wider than the screen', async ({ page }) => {
      for (const route of ROUTES) {
        await open(page, route);
        await expectNoHorizontalOverflow(page);
      }
    });

    test('LGU title is never covered by the filters', async ({ page }) => {
      await open(page, '/lgu');
      const overlap = await page.evaluate(() => {
        const h1 = document.querySelector('h1').getBoundingClientRect();
        return [...document.querySelectorAll('header input, header [class*=categoryInputWrap]')]
          .map((el) => el.getBoundingClientRect())
          .some((r) => !(r.right <= h1.left || r.left >= h1.right || r.bottom <= h1.top || r.top >= h1.bottom));
      });
      expect(overlap).toBe(false);
      const clipped = await page.evaluate(() => [...document.querySelectorAll('article')].filter((a) => a.scrollWidth > a.clientWidth + 1).length);
      expect(clipped).toBe(0);
    });

    test('Write type chips never run into the evidence column', async ({ page }) => {
      await open(page, '/write');
      const overlap = await page.evaluate(() => {
        const chips = [...document.querySelectorAll('button')]
          .filter((b) => /^(Complaint|Suggestion|Compliment)$/.test(b.textContent.trim()))
          .map((b) => b.getBoundingClientRect());
        const heading = [...document.querySelectorAll('h2,h3,strong,p')].find((e) => /Attach evidence/.test(e.textContent)).getBoundingClientRect();
        return chips.some((r) => r.right > heading.left && r.left < heading.right && r.top < heading.bottom + 120 && r.bottom > heading.top - 10);
      });
      expect(overlap).toBe(false);
    });
  });
}

test.describe('phone tab bar', () => {
  test.use({ viewport: PHONE, isMobile: true, hasTouch: true });

  test('last card is not hidden behind the tab bar', async ({ page }) => {
    await asCitizen(page);
    await open(page, '/feed/for-you');
    const clear = await page.evaluate(async () => {
      window.scrollTo(0, document.documentElement.scrollHeight);
      await new Promise((r) => setTimeout(r, 300));
      const bar = [...document.querySelectorAll('nav[aria-label=Primary]')].find((n) => n.getBoundingClientRect().width > 0).getBoundingClientRect();
      const cards = document.querySelectorAll('article');
      return cards[cards.length - 1].getBoundingClientRect().bottom <= bar.top + 1;
    });
    expect(clear).toBe(true);
  });
});
