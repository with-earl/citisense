import '../src/styles/index.css';
import { Suspense } from 'react';
import { Public_Sans } from 'next/font/google';
import Script from 'next/script';
import AppProviders from '../src/components/providers/AppProviders.jsx';
import ErrorBoundary from '../src/components/ErrorBoundary.jsx';
import ToastContainer from '../src/components/Toast/Toast.jsx';

import ScrollToTop from '../src/components/ScrollToTop/ScrollToTop.jsx';

// Public Sans (built for public-service UIs). Only 400-700 are loaded, so any
// leftover heavier weight in component CSS renders at 700 until it is migrated.
const publicSans = Public_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-public-sans',
  display: 'swap',
});

export const metadata = {
  title: {
    default: 'CitiSense',
    template: '%s · CitiSense',
  },
  description: 'Civic voice platform',
};

// viewport-fit=cover makes env(safe-area-inset-*) work for the fixed mobile bars.
export const viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#ffffff',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={publicSans.variable} suppressHydrationWarning>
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
