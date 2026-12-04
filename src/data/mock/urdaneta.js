// Builds the Urdaneta mock dataset (demo mode, ?demo=mock) in the same shapes the
// app reads from Supabase. Times are relative to now, so the data never goes stale.
import { BY_HANDLE, PERSONA, PERSONA_FOLLOWING, USERS } from './people.js';
import { NOTIFICATIONS, PERSONA_POSTS, POSTS, TOPICS } from './posts.js';

// Bump when the content changes, so browsers re-seed instead of keeping old copies.
export const MOCK_VERSION = 'v1';

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

// [raw status column, is_verified_post, dismissed] as the posts table stores them.
const STATUS = {
  review: ['under_review', false, false],
  progress: ['in_progress', true, false],
  hold: ['on_hold', true, false],
  resolved: ['resolved', true, false],
  verified: ['verified', true, false],
  dismissed: ['dismissed', false, true],
};

/** A local date `daysAgo` days back at hh:mm, never later than a few minutes ago. */
function stamp(now, daysAgo, hour, minute = 0) {
  const date = new Date(now - daysAgo * DAY);
  date.setHours(hour, minute, 0, 0);
  return Math.min(date.getTime(), now - 5 * 60_000);
}

const iso = (ms) => new Date(ms).toISOString();

function profileOf(handle) {
  const user = BY_HANDLE[handle];
  if (!user) throw new Error(`Mock data: unknown person "${handle}"`);
  return user;
}

function build(now) {
  const posts = [];
  const discussions = [];

  for (const p of [...POSTS, ...PERSONA_POSTS]) {
    const author = profileOf(p.by);
    const id = `demo-${p.key}`;
    const created = stamp(now, p.d, p.h, p.m);
    const [status, verified, dismissed] = STATUS[p.status];
    const thread = p.thread ?? [];

    // Comments in order, each after the one before and never in the future.
    let last = created;
    thread.forEach((item, index) => {
      const remaining = thread.length - index;
      const at = Math.min(Math.max(created + item.at * HOUR, last + 60_000), now - remaining * 60_000);
      last = at;
      const by = profileOf(item.by);
      discussions.push({
        id: `${id}-c${index}`,
        post_id: id,
        user_id: by.id,
        parent_id: item.re != null ? `${id}-c${item.re}` : null,
        body: item.text,
        image_url: null,
        likes_count: item.likes ?? 0,
        is_admin: !!item.official,
        is_pinned: !!item.pin,
        created_at: iso(at),
        profiles: { username: by.username, avatar: by.avatar },
      });
    });

    posts.push({
      id,
      user_id: author.id,
      content: p.text,
      service: p.service,
      location: p.brgy,
      barangay: p.brgy,
      type: p.type,
      status,
      is_verified_post: verified,
      dismissed,
      created_at: iso(created),
      // The first status change; City performance measures reply time from it.
      updated_at: p.resp ? iso(Math.min(created + p.resp * DAY, now - 60_000)) : undefined,
      profiles: { username: author.username, avatar: author.avatar },
      raises_count: p.raises,
      shares_count: p.shares ?? 0,
      reacts_count: Math.round(p.raises * 0.4),
      discuss_count: thread.filter((item) => item.re == null).length,
      final_mood: p.mood,
      mood_confidence: p.conf,
      mood_source: 'reactions',
    });
  }

  posts.sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at));

  const notifications = NOTIFICATIONS.map(([type, actor, message, page, days, hour, unread], index) => ({
    id: `mock-n${index + 1}`,
    type,
    actor,
    message,
    page,
    unread,
    created_at: iso(stamp(now, days, hour)),
  })).reverse();

  return {
    persona: {
      id: PERSONA.id,
      metadata: { username: PERSONA.username, avatar: PERSONA.avatar, barangay: PERSONA.barangay },
    },
    users: USERS.filter((user) => !user.official),
    posts,
    discussions,
    notifications,
    topics: TOPICS,
    following: PERSONA_FOLLOWING,
  };
}

let cache = null;

export function getMockData() {
  if (!cache) cache = build(Date.now());
  return cache;
}

/** A profile as useProfile returns it, by id or username; stats come from the posts. */
export function findMockProfile({ id, username }) {
  const wanted = String(username ?? '').replace(/^@/, '').toLowerCase();
  const user = USERS.find((u) => (id && u.id === id) || (wanted && u.username.toLowerCase() === wanted));
  if (!user) return null;
  const own = getMockData().posts.filter((post) => post.user_id === user.id);
  return {
    id: user.id,
    username: user.username,
    avatar: user.avatar,
    barangay: user.barangay,
    role: user.official ? 'official' : 'citizen',
    setup_complete: true,
    following_count: user.following_count,
    followers_count: user.followers_count,
    raisesCount: own.reduce((sum, post) => sum + post.raises_count, 0),
    resolvedCount: own.filter((post) => post.status === 'resolved').length,
  };
}
