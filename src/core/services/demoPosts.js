import { isMockData } from '@core/lib/demoMode.js';
import { MOCK_VERSION, getMockData } from '@/data/mock/urdaneta.js';

const DEMO_POSTS_KEY = 'citisense-demo-posts-v1';

// Test fixtures and the Urdaneta mock dataset are stored apart, so switching never mixes them.
function postStore() {
  return isMockData()
    ? { key: `citisense-mock-posts-${MOCK_VERSION}`, seed: () => getMockData().posts }
    : { key: DEMO_POSTS_KEY, seed: () => DEFAULT_DEMO_POSTS };
}

const DEFAULT_DEMO_POSTS = [
  {
    id: 'demo-1',
    content: 'The street lights along Main Street have been out for a week now. It\'s becoming a safety concern for pedestrians at night. Please address this issue urgently.',
    service: 'Infrastructure',
    location: 'Main Street',
    barangay: 'Barangay 1',
    type: 'complaint',
    status: 'Under Review',
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
    user_id: 'demo-user-1',
    profiles: {
      username: 'citizen_jane',
      avatar: '/avatars/avatar_1.png'
    },
    raises_count: 12,
    shares_count: 5
  },
  {
    id: 'demo-2',
    content: 'I suggest adding more trash bins in the public park near the city hall. During weekends, the area gets crowded and trash accumulates quickly.',
    service: 'Environment',
    location: 'City Hall Park',
    barangay: 'Barangay 3',
    type: 'suggestion',
    status: 'In Progress',
    is_verified_post: true,
    created_at: new Date(Date.now() - 86400000 * 5).toISOString(),
    updated_at: new Date(Date.now() - 86400000 * 4).toISOString(),
    user_id: 'demo-user-2',
    profiles: {
      username: 'mark_citizen',
      avatar: '/avatars/avatar_2.png'
    },
    raises_count: 8,
    shares_count: 3
  },
  {
    id: 'demo-3',
    content: 'I want to commend the city maintenance team for the quick response to the pothole repair on Oak Avenue. The road is now smooth and safe for motorists. Great job!',
    service: 'Infrastructure',
    location: 'Oak Avenue',
    barangay: 'Barangay 2',
    type: 'compliment',
    status: 'Resolved',
    is_verified_post: true,
    created_at: new Date(Date.now() - 86400000 * 7).toISOString(),
    user_id: 'demo-user-3',
    profiles: {
      username: 'grateful_resident',
      avatar: '/avatars/avatar_3.png'
    },
    raises_count: 25,
    shares_count: 12,
    image_url: '/box.jpg'
  },
  {
    // The demo citizen's own post, resolved, so the Resolved moment can be seen.
    id: 'demo-4',
    content: 'The water pump at the health centre has been broken since Monday. Patients have to bring their own water.',
    service: 'Health',
    location: 'Health Centre',
    barangay: 'Barangay 4',
    type: 'complaint',
    status: 'resolved',
    is_verified_post: true,
    created_at: new Date(Date.now() - 86400000 * 9).toISOString(),
    updated_at: new Date(Date.now() - 86400000 * 8).toISOString(),
    user_id: 'demo-citizen',
    profiles: {
      username: 'demo_citizen',
      avatar: '/avatars/avatar_1.png'
    },
    raises_count: 6,
    shares_count: 1
  }
];

function safeParse(json, fallback) {
  try { return JSON.parse(json); } catch { return fallback; }
}

export function listDemoPosts() {
  const { key, seed } = postStore();
  const raw = window.localStorage.getItem(key);
  const parsed = safeParse(raw ?? '[]', []);
  const posts = Array.isArray(parsed) ? parsed : [];

  // Seed on first use; edits, new posts and deletes are kept per browser.
  if (posts.length === 0) {
    const initial = seed();
    window.localStorage.setItem(key, JSON.stringify(initial));
    return initial;
  }

  return posts;
}

export function upsertDemoPost(row) {
  const existing = listDemoPosts().filter((item) => item?.id !== row?.id);
  const next = [row, ...existing].slice(0, 200);
  window.localStorage.setItem(postStore().key, JSON.stringify(next));
  return row;
}

export function updateDemoPost(postId, updater) {
  const existing = listDemoPosts();
  const next = existing.map((row) => {
    if (row?.id !== postId) return row;
    return typeof updater === 'function' ? updater(row) : { ...row, ...updater };
  });
  window.localStorage.setItem(postStore().key, JSON.stringify(next));
  return next.find((row) => row?.id === postId) ?? null;
}

export function searchDemoPosts(query) {
  const q = (query ?? '').trim().toLowerCase();
  if (!q) return [];
  return listDemoPosts().filter((row) => {
    const hay = `${row?.content ?? ''} ${row?.service ?? ''} ${row?.location ?? ''} ${row?.barangay ?? ''}`.toLowerCase();
    return hay.includes(q);
  });
}

export function deleteDemoPost(postId) {
  const existing = listDemoPosts();
  const next = existing.filter((row) => row?.id !== postId);
  window.localStorage.setItem(postStore().key, JSON.stringify(next));
}

// Demo discussions (demo mode only). demo-2 has an official LGU reply; demo-1 has none yet.
const DEMO_DISCUSSIONS = [
  {
    id: 'demo-d1',
    post_id: 'demo-1',
    user_id: 'demo-user-2',
    parent_id: null,
    body: 'Same on the corner near the bakery. It has been dark for days.',
    likes_count: 4,
    created_at: new Date(Date.now() - 86400000).toISOString(),
    profiles: { username: 'mark_citizen', avatar: '/avatars/avatar_2.png' },
  },
  {
    id: 'demo-d2',
    post_id: 'demo-2',
    user_id: 'demo-lgu',
    parent_id: null,
    body: 'Thank you. The General Services Office will place four more bins in the park by Friday.',
    likes_count: 6,
    is_admin: true,
    is_pinned: true,
    created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
    profiles: { username: 'urdaneta_gso', avatar: '/avatars/avatar_8.png' },
  },
  {
    id: 'demo-d3',
    post_id: 'demo-2',
    user_id: 'demo-user-1',
    parent_id: null,
    body: 'Good idea. Recycling bins would help too.',
    likes_count: 2,
    created_at: new Date(Date.now() - 86400000 * 4).toISOString(),
    profiles: { username: 'citizen_jane', avatar: '/avatars/avatar_1.png' },
  },
];

export function listDemoDiscussions(postId) {
  const rows = isMockData() ? getMockData().discussions : DEMO_DISCUSSIONS;
  return rows.filter((row) => row.post_id === postId);
}
