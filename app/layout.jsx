import '../src/styles/index.css';
import { Suspense } from 'react';
import localFont from 'next/font/local';
import Script from 'next/script';
import AppProviders from '../src/components/providers/AppProviders.jsx';
import ErrorBoundary from '../src/components/ErrorBoundary.jsx';
import ToastContainer from '../src/components/Toast/Toast.jsx';

import ScrollToTop from '../src/components/ScrollToTop/ScrollToTop.jsx';
import { THEME_BOOT_SCRIPT } from '../src/core/lib/theme.js';

// Public Sans (built for public-service UIs), self-hosted so builds never depend
// on downloading fonts. Only 400-700 are loaded, so any leftover heavier weight
// in component CSS renders at 700 until it is migrated.
const publicSans = localFont({
  src: [
    { path: '../node_modules/@fontsource/public-sans/files/public-sans-latin-400-normal.woff2', weight: '400', style: 'normal' },
    { path: '../node_modules/@fontsource/public-sans/files/public-sans-latin-500-normal.woff2', weight: '500', style: 'normal' },
    { path: '../node_modules/@fontsource/public-sans/files/public-sans-latin-600-normal.woff2', weight: '600', style: 'normal' },
    { path: '../node_modules/@fontsource/public-sans/files/public-sans-latin-700-normal.woff2', weight: '700', style: 'normal' },
  ],
  variable: '--font-public-sans',
  display: 'swap',
});

export const metadata = {
  title: {
    default: 'CitiSense',
    template: '%s · CitiSense',
  },
  description: 'See what Urdaneta is raising. Post what you see, raise what matters, and track it to Resolved.',
  // Sharing previews need absolute URLs (design-audit §12.9).
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  openGraph: { siteName: 'CitiSense', locale: 'en_PH', type: 'website' },
  twitter: { card: 'summary_large_image' },
};

// viewport-fit=cover makes env(safe-area-inset-*) work for the fixed mobile bars.
export const viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  // Browser bar matches the header in each theme (design-audit §12.10).
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#111827' },
  ],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={publicSans.variable} suppressHydrationWarning>
      <head>
        {/* Static script: sets the theme before first paint, so there is no light flash. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT_SCRIPT }} />
      </head>
      <body suppressHydrationWarning>
        <Script id="remove-extension-hydration-noise" strategy="beforeInteractive">
          {`
            (function () {
              function clean(root) {
                if (!root || !root.querySelectorAll) return;

                if (root.hasAttribute && root.hasAttribute('fdprocessedid')) {
                  root.removeAttribute('fdprocessedid');
                }

                root.querySelectorAll('[fdprocessedid]').forEach(function (node) {
                  node.removeAttribute('fdprocessedid');
                });
              }

              clean(document.documentElement);

              var observer = new MutationObserver(function (mutations) {
                mutations.forEach(function (mutation) {
                  if (mutation.type === 'attributes' && mutation.attributeName === 'fdprocessedid') {
                    mutation.target.removeAttribute('fdprocessedid');
                  }

                  mutation.addedNodes.forEach(function (node) {
                    if (node.nodeType === 1) clean(node);
                  });
                });
              });

              observer.observe(document.documentElement, {
                subtree: true,
                childList: true,
                attributes: true,
                attributeFilter: ['fdprocessedid']
              });

              window.addEventListener('load', function () {
                clean(document.documentElement);
                window.setTimeout(function () {
                  clean(document.documentElement);
                  observer.disconnect();
                }, 2000);
              });
            })();
          `}
        </Script>
        <ErrorBoundary>
          <Suspense fallback={null}>
            <ScrollToTop />
          </Suspense>
          <AppProviders>{children}</AppProviders>
          <ToastContainer />
        </ErrorBoundary>
      </body>
    </html>
  );
}
