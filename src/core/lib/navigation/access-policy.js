import { getUserAudience, USER_ROLES } from '../auth/roles.js';
import { routes } from './routes.js';

const GUEST_ALLOWED_EXACT = new Set([
  '/',
  '/feed',
  routes.auth,
  '/auth/callback',
  '/create-password',
  '/agreement',
]);

const GUEST_ALLOWED_PATTERNS = [
  /^\/feed\/(?:for-you|forYou)$/,
  /^\/post\/[^/]+$/,
  /^\/discuss\/[^/]+$/,
  /^\/profile\/[^/]+$/,
];

function normalizePathname(pathname) {
  const value = String(pathname ?? '/');
  if (value.length > 1 && value.endsWith('/')) return value.slice(0, -1);
  return value || '/';
}

// App routes that need an account. Checked before the public patterns, so
// reserved names like /profile/settings are never treated as a username.
const MEMBER_ONLY_PATTERNS = [
  /^\/(?:explore|lgu|city|track|write|notifications|search|saved|drafts|for-later|settings|support|setup)$/,
  /^\/feed\/(?!for-you$|forYou$)[^/]+$/,
  /^\/home\/[^/]+$/,
  /^\/profile(?:\/(?:timeline|activity-log|edit|drafts|saved|settings|support|for-later))?$/,
  /^\/feedback\/[^/]+\/timeline$/,
];

function isMemberOnly(pathname) {
  return MEMBER_ONLY_PATTERNS.some(pattern => pattern.test(pathname));
}

function isGuestAllowed(pathname) {
  if (isMemberOnly(pathname)) return false;
  if (GUEST_ALLOWED_EXACT.has(pathname)) return true;
  if (GUEST_ALLOWED_PATTERNS.some(pattern => pattern.test(pathname))) return true;
  // Not an app route at all: let the 404 page render instead of redirecting.
  return true;
}

function isAdminPath(pathname) {
  return pathname === '/admin' || pathname.startsWith('/admin/');
}

export function resolveRouteAccess({ pathname, session }) {
  const normalizedPath = normalizePathname(pathname);
  const audience = getUserAudience(session);

  if (audience === USER_ROLES.GUEST) {
    if (!isGuestAllowed(normalizedPath)) {
      return {
        allowed: false,
        redirectTo: routes.root,
        promptLogin: true,
        promptMessage: 'Please sign in to access this page.',
      };
    }
    return { allowed: true };
  }

  if (isAdminPath(normalizedPath)) {
    return {
      allowed: false,
      redirectTo: routes.feed,
      promptLogin: false,
    };
  }

  return { allowed: true };
}
