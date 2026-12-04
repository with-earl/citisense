import { URDANETA_BARANGAYS } from '../../constants/index.js';
import { normalizeIncidentLocationLabel } from '../../core/utils/location.js';
import { formatMoodLabel, summarizeMoodFromPosts } from '../../core/utils/mood.js';

export const VERIFIED_STATUSES = ['In Progress', 'On Hold', 'Resolved'];
export const NOT_ACCEPTED_STATUSES = ['Dismissed', 'Closed', 'Invalid'];

export function normalizeLocation(post) {
  const barangay = normalizeIncidentLocationLabel(post?.raw?.barangay);
  if (URDANETA_BARANGAYS.includes(barangay)) return barangay;

  const location = normalizeIncidentLocationLabel(post?.location);
  if (!location) return null;

  const match = URDANETA_BARANGAYS.find((name) => location.toLowerCase().includes(name.toLowerCase()));
  return match ?? null;
}

export const TIME_FILTER_OPTIONS = [
  { value: 'all', label: 'All time' },
  { value: '15', label: 'Last 15 days' },
  { value: '30', label: 'Last 30 days' },
];

export function filterPosts(posts, service, location, timeRange = 'all') {
  return posts.filter((post) => {
    if (service !== 'all' && post.service !== service) return false;
    if (location !== 'all' && normalizeLocation(post) !== location) return false;
    
    if (timeRange !== 'all') {
      const days = parseInt(timeRange);
      const postDate = new Date(post.created_at).getTime();
      const cutoff = Date.now() - (days * 24 * 60 * 60 * 1000);
      if (postDate < cutoff) return false;
    }

    return true;
  });
}

export function deriveFilteredMood(posts) {
  const summary = summarizeMoodFromPosts(posts, {
    allowPrediction: true,
    minTotal: 1,
    minShare: 0,
  });
  if (summary.mood) {
    const pct = Math.round(summary.confidence * 100);
    const lowerMood = formatMoodLabel(summary.mood).toLowerCase();
    return {
      label: formatMoodLabel(summary.mood),
      value: pct,
      detail: `${pct}% of feedbacks is ${lowerMood}`,
    };
  }

  if (summary.total > 0) {
    return {
      label: 'Mixed mood',
      value: 0,
      detail: '0% of feedbacks',
    };
  }

  if (posts.length === 0) {
    return {
      label: 'No mood data yet',
      value: 0,
      detail: '0% of feedbacks',
    };
  }

  return {
    label: 'No mood data yet',
    value: 0,
    detail: '0% of feedbacks',
  };
}

function formatDuration(hours) {
  if (hours < 24) return `${Math.max(1, Math.round(hours))}h`;
  return `${Math.max(1, Math.round(hours / 24))}d`;
}

// Average time from posting to the first status change, counting only posts
// with a recorded update. Null when nothing has been answered yet, so the page
// says so instead of showing an estimate.
export function deriveResponseTime(posts) {
  const responded = posts.filter((p) => p.status && p.status !== 'Under Review' && p.updated_at);
  if (responded.length === 0) return null;

  const avgHours = responded.reduce((sum, post) => {
    const diffMs = new Date(post.updated_at).getTime() - new Date(post.created_at).getTime();
    return sum + Math.max(0, diffMs / (1000 * 60 * 60));
  }, 0) / responded.length;

  return {
    value: formatDuration(avgHours),
    detail: avgHours <= 72 ? 'Within the 3-day reply target' : 'Slower than the 3-day reply target',
  };
}

// Returns average star rating (1-5) from resolved feedbacks that have been rated.
// Returns a string like '4.2' or null if no ratings exist yet.
export function deriveSatisfactionScore(posts) {
  const rated = posts.filter(
    (p) => p.status === 'Resolved' && p.rating != null && Number.isFinite(Number(p.rating))
  );
  if (rated.length === 0) return null;
  const avg = rated.reduce((sum, p) => sum + Number(p.rating), 0) / rated.length;
  return avg.toFixed(1);
}
