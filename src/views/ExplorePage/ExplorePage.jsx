import { useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { IconBack, IconCityPerformance, IconDisclosure, IconExplore } from '@/components/ui/icons.js';
import FeedCard from '../../components/FeedCard/FeedCard.jsx';
import FeedCardSkeleton from '../../components/FeedCard/FeedCardSkeleton.jsx';
import FeedAside from '../../components/RightAside/FeedAside.jsx';
import Button from '../../components/ui/Button.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import ErrorState from '../../components/ui/ErrorState.jsx';
import SearchInput from '../../components/ui/SearchInput.jsx';
import SegmentedControl from '../../components/ui/SegmentedControl.jsx';
import { getStatusMeta } from '../../components/ui/StatusTrack.jsx';
import { useFeedboxGroups } from '@core/hooks/useFeedboxGroups.js';
import { routes } from '@core/lib/navigation/routes.js';
import { mapPosts } from '@core/utils/postMapper.js';
import { summarizeMoodFromPosts, formatMoodLabel } from '@core/utils/mood.js';
import { SERVICE_CATEGORIES, URDANETA_BARANGAYS } from '../../constants/index.js';
import styles from './ExplorePage.module.css';

// Groupings (design-audit §11.3). Keys and query names match the old /feedbox links.
const GROUPINGS = {
  service: { label: 'Category', noun: ['category', 'categories'], queryKey: 'category', items: SERVICE_CATEGORIES },
  location: { label: 'Location', noun: ['place', 'places'], queryKey: 'barangay', items: URDANETA_BARANGAYS },
  type: { label: 'Type', noun: ['type', 'types'], queryKey: 'type', items: ['Complaint', 'Suggestion', 'Compliment'] },
  status: {
    label: 'Status',
    noun: ['status', 'statuses'],
    queryKey: 'status',
    items: ['Under Review', 'Verified', 'In Progress', 'On Hold', 'Resolved', 'Dismissed'],
  },
};
const GROUPING_ORDER = ['service', 'location', 'type', 'status'];

function formatTypeLabel(value) {
  if (value === 'suggestion') return 'Suggestion';
  if (value === 'compliment') return 'Compliment';
  return 'Complaint';
}

function displayLabel(item, grouping) {
  return grouping === 'status' ? getStatusMeta(item).label : item;
}

// "Verified" covers every post past verification.
function matchesGroup(entry, grouping, item) {
  if (grouping === 'type') return formatTypeLabel(entry.post.type) === item;
  if (grouping === 'status') {
    if (item === 'Verified') return ['Verified', 'In Progress', 'On Hold', 'Resolved'].includes(entry.post.status);
    return entry.post.status === item;
  }
  if (grouping === 'service') return entry.post.service === item;
  return entry.row?.location_group === item;
}

function plural(count, [one, many]) {
  return `${count} ${count === 1 ? one : many}`;
}

export default function ExplorePage({ setPage, setSearchQuery }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { rows, loading, error, reload } = useFeedboxGroups();
  const [query, setQuery] = useState('');
  const [showEmptyGroups, setShowEmptyGroups] = useState(false);

  const grouping = GROUPING_ORDER.includes(searchParams.get('tab')) ? searchParams.get('tab') : 'service';
  const config = GROUPINGS[grouping];
  const rawFilter = searchParams.get(config.queryKey);
  const selected = rawFilter && grouping === 'type' ? formatTypeLabel(rawFilter) : rawFilter;

  const entries = useMemo(() => mapPosts(rows).map((post, index) => ({ post, row: rows[index] })), [rows]);

  const groups = useMemo(() => config.items.map((item) => {
    const matches = entries.filter((entry) => matchesGroup(entry, grouping, item));
    const mood = summarizeMoodFromPosts(matches.map((entry) => entry.post), { allowPrediction: true, minTotal: 1, minShare: 0 });
    return {
      item,
      label: displayLabel(item, grouping),
      count: matches.length,
      raises: matches.reduce((sum, entry) => sum + Number(entry.row?.raises_count ?? 0), 0),
      mood: mood?.mood ? formatMoodLabel(mood.mood) : null,
    };
  }).sort((a, b) => b.count - a.count || b.raises - a.raises), [config, entries, grouping]);

  const activeGroups = groups.filter((group) => group.count > 0);
  const emptyGroups = groups.filter((group) => group.count === 0);
  const selectedPosts = selected
    ? entries.filter((entry) => matchesGroup(entry, grouping, selected)).map((entry) => entry.post)
    : [];

  function go(params) {
    router.push(`${routes.explore}?${new URLSearchParams(params).toString()}`, { scroll: false });
  }

  function runSearch(event) {
    event.preventDefault();
    const next = query.trim();
    if (!next) return;
    setSearchQuery?.(next);
    setPage?.('search');
  }

  if (selected) {
    return (
      <div className={styles.page}>
        <div className={styles.resultsHeader}>
          <Button variant="link" onClick={() => go({ tab: grouping })}>
            <IconBack size={16} aria-hidden="true" />
            All {config.noun[1]}
          </Button>
          <h1>{displayLabel(selected, grouping)}</h1>
          {!loading && !error ? <p>{plural(selectedPosts.length, ['post', 'posts'])}</p> : null}
        </div>
        <div className={styles.results}>
          {loading ? <FeedCardSkeleton /> : null}
          {!loading && error ? <ErrorState title="Couldn't load these posts." onRetry={reload} /> : null}
          {!loading && !error && selectedPosts.length === 0 ? (
            <EmptyState icon={IconExplore} title="No posts here yet" message="Choose another group to see more." />
          ) : null}
          {selectedPosts.map((post) => <FeedCard key={post.id} post={post} />)}
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1>Explore</h1>
        <p>See what Urdaneta is raising, by category, place, type or status.</p>
      </header>

      <form className={styles.search} role="search" onSubmit={runSearch}>
        <SearchInput
          aria-label="Search posts and people"
          placeholder="Search posts and people"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </form>

      <section className={styles.section} aria-labelledby="explore-pulse">
        <h2 id="explore-pulse" className={styles.sectionTitle}>City pulse</h2>
        <div className={styles.pulse}>
          <FeedAside setPage={setPage} setSearchQuery={setSearchQuery} />
        </div>
        <button type="button" className={styles.performanceLink} onClick={() => setPage?.('lgu')}>
          <IconCityPerformance size={20} aria-hidden="true" />
          <span>
            <strong>City performance</strong>
            <span>How offices respond: reply times, resolution and trends.</span>
          </span>
          <IconDisclosure size={16} aria-hidden="true" />
        </button>
      </section>

      <section className={styles.section} aria-labelledby="explore-groups">
        <div className={styles.groupsHeader}>
          <h2 id="explore-groups" className={styles.sectionTitle}>Browse posts</h2>
          <SegmentedControl
            label="Group by"
            items={GROUPING_ORDER.map((key) => ({ value: key, label: GROUPINGS[key].label }))}
            value={grouping}
            onChange={(next) => { setShowEmptyGroups(false); go({ tab: next }); }}
          />
        </div>

        {loading ? <div className={styles.listSkeleton} aria-hidden="true" /> : null}
        {!loading && error ? <ErrorState title="Couldn't load the groups." onRetry={reload} /> : null}

        {!loading && !error ? (
          <>
            {activeGroups.length === 0 ? (
              <EmptyState icon={IconExplore} title="No posts yet" message="Posts appear here once people start writing." />
            ) : (
              <ul className={styles.list}>
                {activeGroups.map((group) => (
                  <li key={group.item}>
                    <button type="button" className={styles.row} onClick={() => go({ tab: grouping, [config.queryKey]: group.item })}>
                      <span className={styles.rowText}>
                        <span className={styles.rowName}>{group.label}</span>
                        <span className={styles.rowMeta}>
                          {plural(group.count, ['post', 'posts'])} · {plural(group.raises, ['raise', 'raises'])}
                          {group.mood ? ` · Mostly ${group.mood.toLowerCase()}` : ''}
                        </span>
                      </span>
                      <IconDisclosure size={16} aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {emptyGroups.length > 0 ? (
              <div className={styles.emptyGroups}>
                <button
                  type="button"
                  className={styles.emptyToggle}
                  aria-expanded={showEmptyGroups}
                  onClick={() => setShowEmptyGroups((open) => !open)}
                >
                  {plural(emptyGroups.length, config.noun)} {emptyGroups.length === 1 ? 'has' : 'have'} no posts yet
                </button>
                {showEmptyGroups ? <p>{emptyGroups.map((group) => group.label).join(', ')}</p> : null}
              </div>
            ) : null}
          </>
        ) : null}
      </section>
    </div>
  );
}
