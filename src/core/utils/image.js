// next/image resizes local files and Supabase Storage (allowed in next.config.mjs).
// Anything else, like blob: previews in Write or other hosts, loads as it is.
const SUPABASE_PUBLIC = /^https:\/\/[a-z0-9-]+\.supabase\.co\/storage\/v1\/object\/public\//;

export function canOptimize(src) {
  if (typeof src !== 'string') return false;
  return (src.startsWith('/') && !src.startsWith('//')) || SUPABASE_PUBLIC.test(src);
}
