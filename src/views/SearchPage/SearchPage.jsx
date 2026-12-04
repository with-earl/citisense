import { useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { IconCategory, IconClose, IconComplaint, IconFilter, IconResolved, IconSearch, IconVerified, IconYou } from '@/components/ui/icons.js';
import FeedCard from '../../components/FeedCard/FeedCard.jsx';
import FeedCardSkeleton from '../../components/FeedCard/FeedCardSkeleton.jsx';
import Avatar from '../../components/ui/Avatar.jsx';
import Button from '../../components/ui/Button.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import ErrorState from '../../components/ui/ErrorState.jsx';
import Popover from '../../components/ui/Popover.jsx';
import Dialog, { DialogTitle } from '../../components/ui/Dialog.jsx';
import { COMPACT, useMediaQuery } from '@core/hooks/useMediaQuery.js';
import SegmentedControl from '../../components/ui/SegmentedControl.jsx';
import SearchFilterSelect from '../../components/ui/SearchFilterSelect.jsx';
import { useSearch } from '@core/hooks/useSearch.js';
import { useAuth } from '@core/context/AuthContext.jsx';
import { useApp } from '@core/context/AppContext.jsx';
import { supabase } from '@core/lib/supabase.js';
import { demoFlag, isMockData } from '@core/lib/demoMode.js';
import { getMockData } from '@/data/mock/urdaneta.js';
import { mapPosts } from '@core/utils/postMapper.js';
import { SERVICE_CATEGORIES } from '../../constants/index.js';
import DateRangePicker from './DateRangePicker.jsx';
import styles from './SearchPage.module.css';

const FROM_OPTIONS = [
  { value: 'anyone', label: 'Anyone' },
  { value: 'following', label: 'People you follow' },
];
const TYPE_OPTIONS = [
  { value: 'all', label: 'All types' },
  { value: 'complaint', label: 'Complaint' },
  { value: 'suggestion', label: 'Suggestion' },
  { value: 'compliment', label: 'Compliment' },
];
const VERIFICATION_OPTIONS = [
  { value: 'all', label: 'All verifications' },
  { value: 'under_review', label: 'Under review' },
  { value: 'verified', label: 'Verified' },
  { value: 'dismissed', label: 'Dismissed' },
];
const RESOLUTION_OPTIONS = [
  { value: 'all', label: 'All resolutions' },
  { value: 'in_progress', label: 'In progress' },
  { value: 'on_hold', label: 'On hold' },
  { value: 'resolved', label: 'Resolved' },
];
const CATEGORY_OPTIONS = [{ value: 'all', label: 'All categories' }, ...SERVICE_CATEGORIES.map((c) => ({ value: c, label: c }))];
const SCOPES = [
  { value: 'feedback', label: 'Posts' },
  { value: 'citizen', label: 'People' },
];

const EMPTY_FILTERS = {
  dateRange: { start: null, end: null },
  from: 'anyone',
  type: 'all',
  verification: 'all',
  resolution: 'all',
  category: 'all',
};

// Format a Date as YYYY-MM-DD using local time (avoids UTC-shift off-by-one)
function toLocalDateStr(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function buildSearchUrl(query, filters, tab) {
  const p = new URLSearchParams();
  if (query) p.set('q', query);
  if (tab && tab !== 'feedback') p.set('tab', tab);
  if (filters?.type && filters.type !== 'all') p.set('type', filters.type);
  if (filters?.from && filters.from !== 'anyone') p.set('from', filters.from);
  if (filters?.category && filters.category !== 'all') p.set('category', filters.category);
  if (filters?.verification && filters.verification !== 'all') p.set('verification', filters.verification);
  if (filters?.resolution && filters.resolution !== 'all') p.set('resolution', filters.resolution);
  if (filters?.dateRange?.start) p.set('date_start', toLocalDateStr(filters.dateRange.start));
  if (filters?.dateRange?.end) p.set('date_end', toLocalDateStr(filters.dateRange.end));
  const qs = p.toString();
  return `/search${qs ? `?${qs}` : ''}`;
}

const labelOf = (options, value) => options.find((option) => option.value === value)?.label ?? value;

/** Active filters as removable chips (design-audit §12.18). Each chip knows how to clear itself. */
function getActiveFilters(filters) {
  const chips = [];
  const { start, end } = filters.dateRange ?? {};
  if (start && end) {
    const fmt = (d) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
    chips.push({ key: 'date', label: `${fmt(start)} – ${fmt(end)}`, clear: { dateRange: { start: null, end: null } } });
  }
  if (filters.from !== 'anyone') chips.push({ key: 'from', label: labelOf(FROM_OPTIONS, filters.from), clear: { from: 'anyone' } });
  if (filters.type !== 'all') {
    chips.push({ key: 'type', label: labelOf(TYPE_OPTIONS, filters.type), clear: { type: 'all', verification: 'all', resolution: 'all' } });
  }
  if (filters.verification !== 'all') {
    chips.push({ key: 'verification', label: labelOf(VERIFICATION_OPTIONS, filters.verification), clear: { verification: 'all', resolution: 'all' } });
  }
  if (filters.resolution !== 'all') chips.push({ key: 'resolution', label: labelOf(RESOLUTION_OPTIONS, filters.resolution), clear: { resolution: 'all' } });
  if (filters.category !== 'all') chips.push({ key: 'category', label: filters.category, clear: { category: 'all' } });
  return chips;
}

function filterPosts(results, filters, followedIds) {
  let list = results ?? [];

  if (filters.type !== 'all') list = list.filter(p => p.raw?.type === filters.type);

  // Verification maps to raw.status (under_review | in_progress | on_hold | resolved | dismissed);
  // "verified" means the post has been actioned.
  if (filters.verification !== 'all') {
    list = list.filter(p => {
      const st = p.raw?.status ?? null;
      if (filters.verification === 'under_review') return st === 'under_review' || st === null;
      if (filters.verification === 'dismissed') return st === 'dismissed';
      if (filters.verification === 'verified') return st === 'in_progress' || st === 'on_hold' || st === 'resolved';
      return true;
    });
  }

  if (filters.verification === 'verified' && filters.resolution !== 'all') {
    list = list.filter(p => p.raw?.status === filters.resolution);
  }

  if (filters.category !== 'all') list = list.filter(p => p.raw?.service === filters.category);

  const { start, end } = filters.dateRange ?? {};
  if (start) {
    const s = new Date(start).setHours(0, 0, 0, 0);
    list = list.filter(p => new Date(p.raw?.created_at ?? p.created_at).getTime() >= s);
  }
  if (end) {
    const e = new Date(end).setHours(23, 59, 59, 999);
    list = list.filter(p => new Date(p.raw?.created_at ?? p.created_at).getTime() <= e);
  }

  // "People you follow" applies once follows have been fetched.
  if (filters.from === 'following' && followedIds !== null) {
    list = list.filter(p => followedIds.has(p.userId ?? p.raw?.user_id));
  }

  return list;
}

function SearchFilters({ filters, onChange }) {
  // Local range so the picker stays responsive while choosing the second date.
  const [localDateRange, setLocalDateRange] = useState(filters.dateRange ?? { start: null, end: null });

  useEffect(() => {
    setLocalDateRange(filters.dateRange ?? { start: null, end: null });
  }, [filters.dateRange?.start, filters.dateRange?.end]);

  function set(key, val) {
    const next = { [key]: val };
    if (key === 'type' && val !== 'complaint') {
      next.verification = 'all';
      next.resolution = 'all';
    }
    onChange(next);
  }

  function onDateChange(val) {
    setLocalDateRange(val);
    if ((val.start && val.end) || (!val.start && !val.end)) set('dateRange', val);
  }

  return (
    <div className={styles.filters}>
      <DateRangePicker value={localDateRange} onChange={onDateChange} placeholder="Date posted" />
      <SearchFilterSelect value={filters.from} onChange={val => set('from', val)} options={FROM_OPTIONS}
        placeholder="Posts from" icon={IconYou} fill variant="flat" emptyValue="anyone" />
      <SearchFilterSelect value={filters.type} onChange={val => set('type', val)} options={TYPE_OPTIONS}
        placeholder="Type" icon={IconComplaint} fill variant="flat" />
      {filters.type === 'complaint' && (
        <SearchFilterSelect value={filters.verification} onChange={val => set('verification', val)} options={VERIFICATION_OPTIONS}
          placeholder="Verification status" icon={IconVerified} fill variant="flat" />
      )}
      {filters.verification === 'verified' && (
        <SearchFilterSelect value={filters.resolution} onChange={val => set('resolution', val)} options={RESOLUTION_OPTIONS}
          placeholder="Resolution status" icon={IconResolved} fill variant="flat" />
      )}
      <SearchFilterSelect value={filters.category} onChange={val => set('category', val)} options={CATEGORY_OPTIONS}
        placeholder="Service category" icon={IconCategory} fill />
    </div>
  );
}

function PeopleResults({ query }) {
  const router = useRouter();
  const [people, setPeople] = useState([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!supabase && demoFlag('data') && isMockData()) {
      const q = query.toLowerCase();
      setPeople(getMockData().users.filter((u) => u.username.toLowerCase().includes(q)));
      return;
    }
    if (!query || !supabase) { setPeople([]); return; }
    setBusy(true);
    supabase
      .from('profiles')
      .select('id, username, avatar, followers_count, raises_count, resolved_count')
      .ilike('username', `%${query}%`)
      .limit(20)
      .then(({ data }) => { setPeople(data ?? []); setBusy(false); });
  }, [query]);

  if (busy) return <FeedCardSkeleton />;
  if (people.length === 0) {
    return <EmptyState icon={IconSearch} title={`No people found for “${query}”`} message="Check the spelling, or search for posts instead." />;
  }

  return (
    <ul className={styles.people}>
      {people.map((person) => (
        <li key={person.id}>
          <button
            type="button"
            className={styles.person}
            onClick={() => {
              window.dispatchEvent(new CustomEvent('citicontrol:trigger-loader'));
              router.push(`/profile/${person.username}`);
            }}
          >
            <Avatar size="md" name={person.username} src={person.avatar?.startsWith('/avatars/') ? person.avatar : null} decorative />
            <span className={styles.personText}>
              <span className={styles.personName}>{person.username}</span>
              <span className={styles.personMeta}>
                {person.followers_count ?? 0} followers · {person.raises_count ?? 0} raises · {person.resolved_count ?? 0} resolved
              </span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

export default function SearchPage({ initialQuery = '', initialFilters, initialTab = 'feedback' }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { session } = useAuth();
  const { openWrite } = useApp() ?? {};
  const committed = initialQuery;
  const activeTab = initialTab;
  const filters = initialFilters ?? EMPTY_FILTERS;
  const isTopicMode = searchParams.get('topic') === '1';
  const [topicResults, setTopicResults] = useState(null);
  const [followedIds, setFollowedIds] = useState(null); // null = not fetched yet
  const currentUserId = session?.user?.id ?? null;

  useEffect(() => {
    if (!isTopicMode) { setTopicResults(null); return; }
    try {
      const stored = sessionStorage.getItem('citisense_topic_posts');
      const parsed = stored ? JSON.parse(stored) : [];
      setTopicResults(mapPosts(Array.isArray(parsed) ? parsed : []));
    } catch {
      setTopicResults([]);
    }
  }, [isTopicMode, committed]);

  useEffect(() => {
    if (!currentUserId || !supabase) { setFollowedIds(null); return; }
    supabase
      .from('follows')
      .select('following_id')
      .eq('follower_id', currentUserId)
      .then(({ data }) => setFollowedIds(new Set((data ?? []).map(r => r.following_id))));
  }, [currentUserId]);

  const { results: searchResults, loading: searchLoading, error: searchError, retry } = useSearch(isTopicMode ? '' : committed);
  const loading = isTopicMode ? false : searchLoading;
  const error = isTopicMode ? null : searchError;
  const results = useMemo(
    () => filterPosts(isTopicMode ? (topicResults ?? []) : searchResults, filters, followedIds),
    [isTopicMode, topicResults, searchResults, filters, followedIds],
  );
  const activeFilters = getActiveFilters(filters);
  const compact = useMediaQuery(COMPACT);
  const [filtersOpen, setFiltersOpen] = useState(false);

  function navigate(nextFilters, nextTab = activeTab) {
    window.dispatchEvent(new CustomEvent('citicontrol:trigger-loader'));
    router.push(buildSearchUrl(committed, nextFilters, nextTab));
  }

  if (!committed) {
    return (
      <div className={styles.page}>
        <h1 className={styles.title}>Search</h1>
        <EmptyState icon={IconSearch} title="Search CitiSense" message="Type in the search field to find posts and people." />
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Results for “{committed}”</h1>

      <div className={styles.toolbar}>
        <SegmentedControl
          label="Search in"
          items={SCOPES}
          value={activeTab}
          onChange={(tab) => navigate(EMPTY_FILTERS, tab)}
        />
        {activeTab === 'feedback' && compact ? (
          <>
            <Button variant="secondary" onClick={() => setFiltersOpen(true)} aria-haspopup="dialog">
              <IconFilter size={16} aria-hidden="true" />
              Filters{activeFilters.length > 0 ? ` (${activeFilters.length})` : ''}
            </Button>
            {filtersOpen ? (
              // Phones: filters in a bottom sheet (design-audit §10.1); results update as you choose.
              <Dialog sheet onClose={() => setFiltersOpen(false)} overlayClassName={styles.sheetOverlay} className={styles.sheet}>
                <DialogTitle asChild><h2 className={styles.sheetTitle}>Filters</h2></DialogTitle>
                <SearchFilters filters={filters} onChange={(change) => navigate({ ...filters, ...change })} />
                <Button variant="primary" className={styles.sheetDone} onClick={() => setFiltersOpen(false)}>
                  {loading ? 'Done' : `Show ${results.length} ${results.length === 1 ? 'post' : 'posts'}`}
                </Button>
              </Dialog>
            ) : null}
          </>
        ) : null}
        {activeTab === 'feedback' && !compact ? (
          <Popover
            align="end"
            panelClassName={styles.filterPanel}
            trigger={(
              <Button variant="secondary">
                <IconFilter size={16} aria-hidden="true" />
                Filters{activeFilters.length > 0 ? ` (${activeFilters.length})` : ''}
              </Button>
            )}
          >
            <SearchFilters filters={filters} onChange={(change) => navigate({ ...filters, ...change })} />
          </Popover>
        ) : null}
      </div>

      {activeTab === 'feedback' && activeFilters.length > 0 ? (
        <ul className={styles.chips} aria-label="Active filters">
          {activeFilters.map((chip) => (
            <li key={chip.key}>
              <button
                type="button"
                className={styles.chip}
                aria-label={`Remove filter: ${chip.label}`}
                onClick={() => navigate({ ...filters, ...chip.clear })}
              >
                {chip.label}
                <IconClose size={16} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      {activeTab === 'citizen' ? <PeopleResults query={committed} /> : (
        <>
          {loading ? <><FeedCardSkeleton /><FeedCardSkeleton /></> : null}
          {!loading && error ? <ErrorState title="Search didn't finish." onRetry={retry} /> : null}
          {!loading && !error ? (
            <p className={styles.count} role="status">
              {results.length} {results.length === 1 ? 'post' : 'posts'} for “{committed}”
            </p>
          ) : null}
          {!loading && !error && results.length === 0 ? (
            <EmptyState
              icon={IconSearch}
              title="Nobody has raised this yet"
              message={activeFilters.length > 0 ? 'Remove a filter, or try other words.' : 'Try other words, or be the first to post about it.'}
              action={<Button variant="primary" onClick={() => openWrite?.()}>Post about it</Button>}
            />
          ) : null}
          {!loading && results.map((post) => <FeedCard key={post.id} post={post} highlight={committed} />)}
        </>
      )}
    </div>
  );
}
