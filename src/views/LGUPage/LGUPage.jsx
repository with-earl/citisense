import { useMemo, useState } from 'react';
import { IconCategory, IconDate, IconLocation, StatusIcon } from '@/components/ui/icons.js';
import SearchFilterSelect from '../../components/ui/SearchFilterSelect.jsx';
import ErrorState from '../../components/ui/ErrorState.jsx';
import { SERVICE_CATEGORY_OPTIONS, URDANETA_BARANGAYS } from '../../constants/index.js';
import { useFeedboxGroups } from '@core/hooks/useFeedboxGroups.js';
import styles from './LGUPage.module.css';
import {
  filterPosts,
  deriveFilteredMood,
  deriveResponseTime,
  deriveSatisfactionScore,
  VERIFIED_STATUSES,
  NOT_ACCEPTED_STATUSES,
  TIME_FILTER_OPTIONS,
} from './LGUPageUtils.js';

const SERVICE_OPTIONS = [{ value: 'all', label: 'All services' }, ...SERVICE_CATEGORY_OPTIONS];
const LOCATION_OPTIONS = [{ value: 'all', label: 'All locations' }, ...URDANETA_BARANGAYS.map((l) => ({ value: l, label: l }))];
const TYPES = [
  { key: 'complaint', label: 'Complaints' },
  { key: 'suggestion', label: 'Suggestions' },
  { key: 'compliment', label: 'Compliments' },
];

const percent = (part, total) => (total > 0 ? Math.round((part / total) * 100) : 0);

/** One KPI tile (design-audit §11.3): value, label, detail; quiet "Not enough data yet" when empty. */
function Kpi({ label, value, detail }) {
  return (
    <article className={styles.kpi}>
      <h2 className={styles.kpiLabel}>{label}</h2>
      {value != null ? (
        <>
          <p className={styles.kpiValue}>{value}</p>
          {detail ? <p className={styles.kpiDetail}>{detail}</p> : null}
        </>
      ) : (
        <p className={styles.kpiEmpty}>Not enough data yet</p>
      )}
    </article>
  );
}

/**
 * 100% stacked bar by status, status colours only (design-audit §12.4).
 * The legend lists every status with icon, count and share, so colour is never the only cue.
 */
function StatusBar({ title, description, segments }) {
  const total = segments.reduce((sum, s) => sum + s.value, 0);
  const summary = segments.map((s) => `${s.label} ${s.value} (${percent(s.value, total)}%)`).join(', ');
  return (
    <article className={styles.chart}>
      <h2 className={styles.chartTitle}>{title}</h2>
      <p className={styles.chartDescription}>{description}</p>
      {total === 0 ? <p className={styles.kpiEmpty}>Not enough data yet</p> : (
        <>
          <div className={styles.stack} role="img" aria-label={`${title}: ${summary}`}>
            {segments.filter((s) => s.value > 0).map((s) => (
              <span
                key={s.key}
                className={styles.segment}
                data-status={s.key}
                style={{ flexGrow: s.value }}
                title={`${s.label}: ${s.value} (${percent(s.value, total)}%)`}
              />
            ))}
          </div>
          <ul className={styles.legend}>
            {segments.map((s) => {
              const Icon = StatusIcon[s.key];
              return (
                <li key={s.key}>
                  <span className={styles.swatch} data-status={s.key} aria-hidden="true" />
                  <Icon size={16} aria-hidden="true" />
                  <span className={styles.legendLabel}>{s.label}</span>
                  <span className={styles.legendValue}>{s.value} · {percent(s.value, total)}%</span>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </article>
  );
}

/** Posts by type: one series, so one hue and direct labels, no legend. */
function TypeBars({ counts }) {
  const max = Math.max(...counts.map((c) => c.value));
  return (
    <article className={styles.chart}>
      <h2 className={styles.chartTitle}>Posts by type</h2>
      <p className={styles.chartDescription}>What people wrote about in this period.</p>
      {max === 0 ? <p className={styles.kpiEmpty}>Not enough data yet</p> : (
        <ul className={styles.bars}>
          {counts.map((c) => (
            <li key={c.key}>
              <span className={styles.barLabel}>{c.label}</span>
              <span className={styles.barTrack}>
                <span className={styles.bar} style={{ width: `${(c.value / max) * 100}%` }} title={`${c.label}: ${c.value}`} />
              </span>
              <span className={styles.barValue}>{c.value}</span>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}

export default function LGUPerformancePage() {
  const [service, setService] = useState('all');
  const [location, setLocation] = useState('all');
  const [period, setPeriod] = useState('30');
  const { posts, loading, error, reload } = useFeedboxGroups();

  const scoped = useMemo(() => filterPosts(posts, service, location, period), [posts, service, location, period]);

  const mood = deriveFilteredMood(scoped);
  const responseTime = deriveResponseTime(scoped);
  const satisfaction = deriveSatisfactionScore(scoped);
  const verifiedCount = scoped.filter((post) => VERIFIED_STATUSES.includes(post.status)).length;
  const resolvedCount = scoped.filter((post) => post.status === 'Resolved').length;
  const complaints = scoped.filter((post) => post.type === 'complaint');
  const verifiedComplaints = complaints.filter((post) => VERIFIED_STATUSES.includes(post.status));

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <h1>City performance</h1>
          <p>How city offices respond to what people raise.</p>
        </div>
        <div className={styles.filters}>
          <SearchFilterSelect value={service} onChange={setService} options={SERVICE_OPTIONS}
            placeholder="Filter service category" icon={IconCategory} fill />
          <SearchFilterSelect value={location} onChange={setLocation} options={LOCATION_OPTIONS}
            placeholder="Filter incident location" icon={IconLocation} fill />
          <SearchFilterSelect value={period} onChange={setPeriod} options={TIME_FILTER_OPTIONS}
            placeholder="Filter time range" icon={IconDate} fill searchable={false} />
        </div>
      </header>

      {error ? <ErrorState title="Couldn't load city performance." onRetry={reload} /> : null}

      {!error && !loading ? (
        <>
          <section className={styles.kpis} aria-label="Key figures">
            <Kpi label="Mood" value={mood.value > 0 ? mood.label : null} detail={`${mood.value}% of posts`} />
            <Kpi label="Average reply time" value={responseTime?.value} detail={responseTime?.detail} />
            <Kpi
              label="Resolution rate"
              value={verifiedCount > 0 ? `${percent(resolvedCount, verifiedCount)}%` : null}
              detail={`${resolvedCount} of ${verifiedCount} verified posts resolved`}
            />
            <Kpi label="Satisfaction" value={satisfaction ? `${satisfaction} / 5` : null} detail="From ratings on resolved posts" />
          </section>

          <section className={styles.charts} aria-label="Charts">
            <StatusBar
              title="Complaint review"
              description="Whether complaints were verified."
              segments={[
                { key: 'verified', label: 'Verified', value: verifiedComplaints.length },
                { key: 'under_review', label: 'Under review', value: complaints.filter((p) => p.status === 'Under Review').length },
                { key: 'dismissed', label: 'Dismissed', value: complaints.filter((p) => NOT_ACCEPTED_STATUSES.includes(p.status)).length },
              ]}
            />
            <StatusBar
              title="Verified complaints"
              description="Where verified complaints stand now."
              segments={[
                { key: 'in_progress', label: 'In progress', value: verifiedComplaints.filter((p) => p.status === 'In Progress').length },
                { key: 'on_hold', label: 'On hold', value: verifiedComplaints.filter((p) => p.status === 'On Hold').length },
                { key: 'resolved', label: 'Resolved', value: verifiedComplaints.filter((p) => p.status === 'Resolved').length },
              ]}
            />
            <TypeBars counts={TYPES.map((t) => ({ ...t, value: scoped.filter((p) => p.type === t.key).length }))} />
          </section>
        </>
      ) : null}
    </div>
  );
}
