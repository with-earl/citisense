import { createClient } from '@supabase/supabase-js';
import { mapPost } from '@core/utils/postMapper.js';

// Link previews (design-audit §12.9) use the public anon key on purpose: a preview
// must only show what a guest could see, so row-level security still applies.
let client = null;

function getPublicClient() {
  if (client) return client;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  client = createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
  return client;
}

/** The post as the app shows it, or null (not configured, not found, or not public). */
export async function getPostPreview(id) {
  const supabase = getPublicClient();
  if (!supabase || !id) return null;
  try {
    const { data, error } = await supabase.from('feedbacks').select('*').eq('id', id).maybeSingle();
    if (error || !data) return null;
    return mapPost(data);
  } catch {
    return null;
  }
}

/** First words of the post, cut at a word boundary. */
export function summarize(text, max = 70) {
  const clean = String(text ?? '').replace(/\[(.*?)\]\(.*?\)/g, '$1').replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max);
  return `${cut.slice(0, cut.lastIndexOf(' ') > 40 ? cut.lastIndexOf(' ') : max).trim()}…`;
}
