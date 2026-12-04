import { defineConfig, devices } from '@playwright/test';

const PORT = 3100;

// UI regression suite. Runs a production build with demo mode on and no
// Supabase, so results never depend on real data. See tests/e2e/README.md.
export default defineConfig({
  testDir: './tests/e2e',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  workers: process.env.CI ? 2 : 4,
  reporter: [['list']],
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'off',
    deviceScaleFactor: 1,
  },
  // The main suite runs in Chromium. verification.spec.js also runs on the
  // device and browser matrix in design-audit §12.21 (emulated, not real devices).
  projects: [
    { name: 'chromium', testIgnore: /verification\.spec\.js/ },
    { name: 'android-chrome-360', testMatch: /verification\.spec\.js/, use: { ...devices['Galaxy S8'] } },
    { name: 'iphone-safari', testMatch: /verification\.spec\.js/, use: { ...devices['iPhone 13'], viewport: { width: 390, height: 844 } } },
    {
      name: 'facebook-in-app',
      testMatch: /verification\.spec\.js/,
      use: {
        ...devices['iPhone 13'],
        viewport: { width: 390, height: 844 },
        userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 [FBAN/FBIOS;FBAV/450.0.0.38.105;FBDV/iPhone14,5;FBMD/iPhone;FBSN/iOS;FBSV/17.0;FBSS/3;FBLC/en_US]',
      },
    },
    { name: 'phone-landscape', testMatch: /verification\.spec\.js/, use: { ...devices['iPhone 13 landscape'] } },
    { name: 'ipad-landscape', testMatch: /verification\.spec\.js/, use: { ...devices['iPad (gen 7) landscape'] } },
    { name: 'desktop-firefox', testMatch: /verification\.spec\.js/, use: { ...devices['Desktop Firefox'] } },
    { name: 'desktop-safari', testMatch: /verification\.spec\.js/, use: { ...devices['Desktop Safari'] } },
    { name: 'reflow-320', testMatch: /verification\.spec\.js/, use: { viewport: { width: 320, height: 640 } } },
    { name: 'wide-1920', testMatch: /verification\.spec\.js/, use: { viewport: { width: 1920, height: 1080 } } },
  ],
  webServer: {
    command: `npx next build && npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    timeout: 300_000,
    reuseExistingServer: !process.env.CI,
    env: {
      NEXT_PUBLIC_ENABLE_DEMO_AUTH: 'true',
      NEXT_PUBLIC_SUPABASE_URL: '',
      NEXT_PUBLIC_SUPABASE_ANON_KEY: '',
    },
  },
});
