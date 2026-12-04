import { useEffect, useRef, useState, forwardRef } from 'react';
import {
  IconCategory,
  IconClose,
  IconDelete,
  IconDiscuss,
  IconEdit,
  IconLink,
  IconFlag,
  IconLocation,
  IconMore,
  IconRaise,
  IconReact,
  IconSave,
  IconShare,
  TypeIcon,
} from '@/components/ui/icons.js';
import { useRouter } from 'next/navigation';
import { useAuth } from '@core/context/AuthContext.jsx';
import { useApp } from '@core/context/AppContext.jsx';
import {
  bookmarkPost,
  reactPost,
  raisePost,
  unbookmarkPost,
  unraisePost,
  flagPost,
} from '@core/services/posts.js';
import { isBookmarkedPost, setBookmarkedPost } from '@core/services/localState.js';
import { formatCount } from '@core/utils/format.js';
import { normalizeIncidentLocationLabel } from '@core/utils/location.js';
import { resolveFeedbackMood } from '@core/utils/mood.js';
import { dedupeMediaItems } from '@core/utils/mediaGrid.js';
import { FEEDBACK_REPORT_FLAGS } from '@core/constants/reportFlags.js';
import Avatar from '../ui/Avatar.jsx';
import Menu from '../ui/Menu.jsx';
import Popover from '../ui/Popover.jsx';
import Tooltip from '../ui/Tooltip.jsx';
import StatusTrack, { StatusBadge } from '../ui/StatusTrack.jsx';
import Dialog, { DialogTitle } from '../ui/Dialog.jsx';
import { showToast } from '../Toast/Toast.jsx';
import MediaCarousel from '../MediaGrid/MediaCarousel.jsx';

import styles from './FeedCard.module.css';
import FeedbackTimelineModal from './FeedbackTimelineModal.jsx';

const TYPE_LABEL = {
  complaint: 'Complaint',
  suggestion: 'Suggestion',
  compliment: 'Compliment',
};

const REACTIONS = [
  { emoji: '\u{1F970}', label: 'Grateful' },
  { emoji: '\u{1F642}', label: 'Satisfied' },
  { emoji: '\u{1F622}', label: 'Sad' },
  { emoji: '\u{1F621}', label: 'Angry' },
];

// The LGU commits to a first reply on complaints within three days.
const REPLY_WINDOW_MS = 3 * 86_400_000;

function formatRelativeTime(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';

  const diff = Date.now() - date.getTime();
  const minute = 60_000;
  const hour = 3_600_000;
  const day = 86_400_000;
  const week = 604_800_000;

  if (diff < minute) return 'now';
  if (diff < hour) return `${Math.max(1, Math.floor(diff / minute))}m ago`;
  if (diff < day) return `${Math.max(1, Math.floor(diff / hour))}h ago`;
  if (diff < week) return `${Math.max(1, Math.floor(diff / day))}d ago`;
  return `${Math.max(1, Math.floor(diff / week))}w ago`;
}

function formatExactDate(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString('en-PH', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function formatSpan(ms) {
  const hours = Math.max(1, Math.ceil(ms / 3_600_000));
  if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'}`;
  const days = Math.ceil(hours / 24);
  return `${days} day${days === 1 ? '' : 's'}`;
}

/** "Reply due in 1 day" while a complaint waits for review; "Reply overdue by 2 days" once late. */
export function getReplySla(post) {
  if (post?.type !== 'complaint' || post?.status !== 'Under Review') return null;
  const createdAt = Date.parse(post?.raw?.created_at ?? post?.created_at ?? '');
  if (!Number.isFinite(createdAt)) return null;
  const remaining = createdAt + REPLY_WINDOW_MS - Date.now();
  return remaining >= 0
    ? { text: `Reply due in ${formatSpan(remaining)}`, late: false }
    : { text: `Reply overdue by ${formatSpan(-remaining)}`, late: true };
}

function getDisplayUsername(post) {
  return String(post?.handle || post?.user || 'Citizen')
    .replace(/^@+/, '')
    .trim() || 'Citizen';
}

function formatBarangay(value) {
  const name = String(value ?? '').trim();
  if (!name) return '';
  return /^(barangay|brgy)/i.test(name) ? name : `Brgy. ${name}`;
}

// Wrap each match of the search query in <mark> (design-audit §12.18).
function highlightText(text, query) {
  const term = String(query ?? '').trim();
  if (!term) return text;
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern = new RegExp(`(${escaped})`, 'gi');
  return text.split(pattern).map((piece, i) => (i % 2 === 1 ? <mark key={i} className={styles.highlight}>{piece}</mark> : piece));
}

function Caption({ content, onOpenDiscuss, isFullView, highlight }) {
  const [expanded, setExpanded] = useState(isFullView);
  const [isClamped, setIsClamped] = useState(false);
  const captionRef = useRef(null);

  useEffect(() => {
    if (captionRef.current) {
      const { scrollHeight, clientHeight } = captionRef.current;
      setIsClamped(scrollHeight > clientHeight);
    }
  }, [content]);

  // Inline links written as [text](url).
  const parts = content.split(/(\[.*?\]\(.*?\))/g);

  const renderedContent = parts.map((part, i) => {
    const match = part.match(/\[(.*?)\]\((.*?)\)/);
    if (!match) return <span key={i}>{highlightText(part, highlight)}</span>;
    const [, text, url] = match;
    const isPostLink = url.includes('/post/');

    const handleClick = (e) => {
      if (!isPostLink) return;
      e.preventDefault();
      e.stopPropagation();
      onOpenDiscuss?.({ id: url.split('/post/')[1] });
    };

    return (
      <a
        key={i}
        href={url}
        className={styles.mentionLink}
        onClick={handleClick}
        target={isPostLink ? undefined : '_blank'}
        rel={isPostLink ? undefined : 'noopener noreferrer'}
      >
        {text}
      </a>
    );
  });

  return (
    <div className={styles.captionWrap}>
      <div
        ref={captionRef}
        className={[styles.caption, !expanded ? styles.captionClamped : ''].filter(Boolean).join(' ')}
      >
        {renderedContent}
      </div>
      {!isFullView && (isClamped || expanded) ? (
        <button
          type="button"
          className={styles.captionToggle}
          aria-expanded={expanded}
          onClick={(e) => {
            e.stopPropagation();
            setExpanded((value) => !value);
          }}
        >
          {expanded ? 'Show less' : 'Read more'}
        </button>
      ) : null}
    </div>
  );
}

/** One fact on the card (type, category, location); a filter button when the page supports it. */
function Fact({ onClick, children, label }) {
  if (!onClick) return <span className={styles.fact}>{children}</span>;
  return (
    <button type="button" className={`${styles.fact} ${styles.factButton}`} onClick={onClick} aria-label={label}>
      {children}
    </button>
  );
}

function ReportModal({
  reportSubmitting,
  reported,
  selectedReportFlags,
  onClose,
  onToggleFlag,
  onSubmit,
  returnFocusRef,
}) {
  return (
    <Dialog
      sheet
      onClose={onClose}
      overlayClassName={styles.modalOverlay}
      className={styles.reportModal}
      returnFocusRef={returnFocusRef}
    >
      <div className={styles.modalHeader}>
        <DialogTitle asChild><h2>Report feedback</h2></DialogTitle>
        <button
          type="button"
          className={styles.modalClose}
          onClick={onClose}
          aria-label="Close report modal"
          disabled={reportSubmitting}
        >
          <IconClose size={20} />
        </button>
      </div>
      <div className={styles.reportModalBody}>
        <div className={styles.reportFlagList} role="group" aria-label="Report reasons">
          {FEEDBACK_REPORT_FLAGS.map((flag) => {
            const checked = selectedReportFlags.includes(flag);
            return (
              <label
                key={flag}
                className={`${styles.reportFlagOption} ${checked ? styles.reportFlagOptionActive : ''}`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => onToggleFlag(flag)}
                  disabled={reportSubmitting || reported}
                />
                <span className={styles.reportFlagMarker} aria-hidden="true">
                  {checked ? <IconFlag size={16} weight="fill" /> : null}
                </span>
                <span className={styles.reportFlagLabel}>{flag}</span>
              </label>
            );
          })}
        </div>
      </div>
      <div className={styles.reportModalActions}>
        <button type="button" className={styles.reportCancelButton} onClick={onClose} disabled={reportSubmitting}>
          Cancel
        </button>
        <button
          type="button"
          className={styles.reportSubmitButton}
          onClick={onSubmit}
          disabled={reportSubmitting || reported || selectedReportFlags.length === 0}
        >
          {reportSubmitting ? 'Reporting…' : (reported ? 'Reported' : 'Submit report')}
        </button>
      </div>
    </Dialog>
  );
}

const FeedCard = forwardRef(({
  post,
  onFilterByType,
  onFilterByCategory,
  onFilterByLocation,
  onViewProfile,
  onDeleted,
  isFullView = false,
  isDiscussMode = false,
  highlight,
  className = '',
}, ref) => {
  const { requireAuth, session } = useAuth() ?? {};
  const router = useRouter();
  const currentUserId = session?.user?.id;
  const isCurrentUser = currentUserId === post.userId;

  const { openDiscuss } = useApp() ?? {};
  const mediaItems = dedupeMediaItems([post.imageUrl, ...(Array.isArray(post.images) ? post.images : [])]).slice(0, 10);

  const [raised, setRaised] = useState(!!post.raisedByMe);
  const [raiseCount, setRaiseCount] = useState(post.raises ?? 0);
  // Plays the Raise lift once after a tap, never on load (design-audit §13.1, Phase 6).
  const [raisePulse, setRaisePulse] = useState(false);
  const [bookmarked, setBookmarked] = useState(() => isBookmarkedPost(post.id));
  const [reaction, setReaction] = useState(post.myReaction || null);
  const [reactCount, setReactCount] = useState(post.reacts ?? 0);
  const [reported, setReported] = useState(!!post.reportedByMe);
  const [removed, setRemoved] = useState(false);

  // Sync state with props when post data changes (reloads, filtering).
  useEffect(() => {
    setRaised(!!post.raisedByMe);
    setRaiseCount(post.raises ?? 0);
    setReactCount(post.reacts ?? 0);
    setReaction(post.myReaction || null);
    setReported(!!post.reportedByMe);
  }, [post.id, post.raisedByMe, post.raises, post.reacts, post.myReaction, post.reportedByMe]);

  const [reportOpen, setReportOpen] = useState(false);
  const [reportSubmitting, setReportSubmitting] = useState(false);
  const [selectedReportFlags, setSelectedReportFlags] = useState([]);
  const [reactsOpen, setReactsOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [timelineOpen, setTimelineOpen] = useState(false);
  const [localRating, setLocalRating] = useState(post?.rating ?? 0);
  const [ratingSaving, setRatingSaving] = useState(false);
  const pressTimer = useRef(null);
  const menuButtonRef = useRef(null);

  const typeLabel = TYPE_LABEL[post.type] ?? TYPE_LABEL.complaint;
  const TypeGlyph = TypeIcon[post.type] ?? TypeIcon.complaint;
  const createdAt = post.raw?.created_at ?? post.created_at ?? post.time;
  const relativeTime = formatRelativeTime(createdAt);
  const exactTime = formatExactDate(post.raw?.created_at ?? post.created_at);
  const barangay = formatBarangay(post.barangay ?? post.raw?.barangay);
  const location = normalizeIncidentLocationLabel(post.location);
  const sla = getReplySla(post);
  const moodSummary = isFullView ? resolveFeedbackMood(post) : null;
  const canEdit = isCurrentUser && post.status === 'Under Review';
  const activeReaction = REACTIONS.find((item) => item.emoji === reaction) ?? null;

  function gate(action, message) {
    if (requireAuth) requireAuth(action, message);
    else action();
  }

  async function handleRate(value) {
    if (ratingSaving) return;
    setRatingSaving(true);
    setLocalRating(value);

    try {
      if (!post.id.startsWith('demo-')) {
        const { supabase } = await import('@core/lib/supabase.js');
        if (supabase) {
          const { error } = await supabase.from('feedbacks').update({ rating: value }).eq('id', post.id);
          if (error) throw error;
        }
      }
      showToast('Rating saved.', 'success');
    } catch {
      setLocalRating(post?.rating ?? 0);
      showToast('Couldn’t save your rating. Try again.', 'error');
    } finally {
      setRatingSaving(false);
    }
  }

  // Every toggle below updates the screen first and rolls back if the server says no.
  function toggleRaise() {
    gate(async () => {
      const next = !raised;
      const before = raiseCount;
      setRaised(next);
      setRaiseCount(next ? before + 1 : Math.max(0, before - 1));
      if (next) setRaisePulse(true);

      const result = next
        ? await raisePost(post.id, currentUserId)
        : await unraisePost(post.id, currentUserId);
      if (result?.error) {
        setRaised(!next);
        setRaiseCount(before);
        showToast(next ? 'Couldn’t raise this post. Try again.' : 'Couldn’t remove your raise. Try again.', 'error');
        return;
      }

      const exactCount = result?.data?.raises_count;
      if (typeof exactCount === 'number') setRaiseCount(exactCount);
    }, 'Sign in to raise this feedback.');
  }

  function toggleBookmark() {
    gate(async () => {
      const next = !bookmarked;
      setBookmarked(next);
      setBookmarkedPost(post.id, next);
      const result = next ? await bookmarkPost(post.id) : await unbookmarkPost(post.id);
      if (result?.error) {
        setBookmarked(!next);
        setBookmarkedPost(post.id, !next);
        showToast('Couldn’t update your saved posts. Try again.', 'error');
        return;
      }
      showToast(next ? 'Saved for later.' : 'Removed from saved.', 'success');
    }, 'Sign in to save feedback for later.');
  }

  function pickReaction(emoji) {
    gate(async () => {
      const isUnreact = reaction === emoji;
      const nextEmoji = isUnreact ? null : emoji;
      const previous = reaction;
      const beforeCount = reactCount;

      setReaction(nextEmoji);
      if (isUnreact) setReactCount(Math.max(0, beforeCount - 1));
      else if (!previous) setReactCount(beforeCount + 1);

      const result = await reactPost(post.id, nextEmoji);
      if (result?.error) {
        setReaction(previous);
        setReactCount(beforeCount);
        showToast('Couldn’t save your reaction. Try again.', 'error');
      }
    }, 'Sign in to react to this feedback.');
  }

  // Tap reacts with the first reaction (or removes yours); press and hold opens the picker.
  function handleMainReactClick(e) {
    e.stopPropagation();
    pickReaction(reaction ?? REACTIONS[0].emoji);
  }

  function handlePressStart() {
    pressTimer.current = setTimeout(() => setReactsOpen(true), 500);
  }

  function handlePressEnd() {
    if (pressTimer.current) clearTimeout(pressTimer.current);
  }

  function openReportModal() {
    gate(() => {
      setSelectedReportFlags([]);
      setReportOpen(true);
    }, 'Sign in to report this feedback.');
  }

  function closeReportModal() {
    if (reportSubmitting) return;
    setReportOpen(false);
    setSelectedReportFlags([]);
  }

  function toggleReportFlag(label) {
    setSelectedReportFlags((current) => (
      current.includes(label) ? current.filter((item) => item !== label) : [...current, label]
    ));
  }

  async function submitReport() {
    if (reported) {
      closeReportModal();
      return;
    }
    if (selectedReportFlags.length === 0) return;

    setReportSubmitting(true);
    setReported(true);
    const result = await flagPost(post.id, selectedReportFlags);
    setReportSubmitting(false);

    if (result?.error) {
      setReported(false);
      showToast(String(result.error?.message ?? 'Couldn’t send your report. Try again.'), 'error');
      return;
    }

    setReportOpen(false);
    showToast('Thanks. Moderators will review this post.', 'success');
  }

  const shareUrl = () => `${window.location.origin}/post/${post.id}`;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(shareUrl());
      showToast('Link copied.', 'success');
    } catch {
      showToast('Couldn’t copy the link.', 'error');
    }
  }

  async function handleShare() {
    if (!navigator.share) {
      handleCopy();
      return;
    }
    try {
      await navigator.share({
        title: 'CitiSense feedback',
        text: post.content.length > 100 ? `${post.content.slice(0, 100)}…` : post.content,
        url: shareUrl(),
      });
    } catch {
      // The person closed the share sheet.
    }
  }

  function openProfile() {
    if (onViewProfile) onViewProfile(post.userId);
    else if (post.user) router.push(`/profile/${post.user.replace('@', '')}`);
  }

  async function confirmDelete() {
    setDeleteConfirmOpen(false);
    setRemoved(true);
    try {
      if (post.id.startsWith('demo-')) {
        const { deleteDemoPost } = await import('@core/services/demoPosts.js');
        deleteDemoPost(post.id);
      } else {
        const { supabase } = await import('@core/lib/supabase.js');
        if (!supabase) throw new Error('offline');
        const { error } = await supabase.from('feedbacks').delete().eq('id', post.id);
        if (error) throw error;
      }
      showToast('Feedback deleted.', 'success');
      if (onDeleted) onDeleted(post.id);
      else if (isFullView) router.replace('/');
    } catch {
      setRemoved(false);
      showToast('Couldn’t delete this feedback. Try again.', 'error');
    }
  }

  const menuItems = [
    { key: 'save', label: bookmarked ? 'Remove from saved' : 'Save for later', Icon: IconSave, onClick: toggleBookmark },
    { key: 'copy', label: 'Copy link', Icon: IconLink, onClick: handleCopy },
    ...(!isCurrentUser && !reported
      ? [{ key: 'report', label: 'Report feedback', Icon: IconFlag, onClick: openReportModal }]
      : []),
    ...(canEdit
      ? [
        { type: 'divider', key: 'owner-divider' },
        { key: 'edit', label: 'Edit', Icon: IconEdit, onClick: () => router.push(`/write?edit=${post.id}`) },
        { key: 'delete', label: 'Delete', Icon: IconDelete, onClick: () => setDeleteConfirmOpen(true), tone: 'danger' },
      ]
      : []),
  ];

  if (removed) return null;

  return (
    <article
      ref={ref}
      className={[styles.card, className].filter(Boolean).join(' ')}
      aria-labelledby={`post-username-${post.id}`}
    >
      <header className={styles.header}>
        <button type="button" className={styles.author} onClick={openProfile}>
          <Avatar
            size="lg"
            name={post.user}
            initials={post.initials}
            src={typeof post.bg === 'string' && post.bg.startsWith('/avatars/') ? post.bg : null}
            bg={post.bg}
            decorative
          />
          <span className={styles.byline}>
            <span className={styles.username} id={`post-username-${post.id}`}>{getDisplayUsername(post)}</span>
            <span className={styles.meta}>
              {barangay ? <span className={styles.metaBarangay}>{barangay}</span> : null}
              {barangay && relativeTime ? <span aria-hidden="true">·</span> : null}
              {relativeTime ? (
                <time className={styles.time} dateTime={createdAt ? new Date(createdAt).toISOString() : undefined} title={exactTime}>
                  {relativeTime}
                </time>
              ) : null}
            </span>
          </span>
        </button>
        <Menu
          align="end"
          label="Post options"
          items={menuItems}
          trigger={(
            <button ref={menuButtonRef} type="button" className={styles.iconButton} aria-label="More actions">
              <IconMore size={20} aria-hidden="true" />
            </button>
          )}
        />
      </header>

      <div className={styles.statusRow}>
        {post.type === 'complaint' ? (
          <StatusTrack
            status={post.status}
            sla={sla?.text}
            slaLate={sla?.late}
            onClick={() => setTimelineOpen(true)}
          />
        ) : (
          <button type="button" className={styles.badgeButton} onClick={() => setTimelineOpen(true)}>
            <span className="visually-hidden">Status: </span>
            <StatusBadge status={post.status} />
            <span className="visually-hidden">. View status timeline</span>
          </button>
        )}
      </div>

      <div className={styles.facts}>
        <Fact onClick={onFilterByType ? () => onFilterByType(post.type) : null} label={`Show ${typeLabel.toLowerCase()}s`}>
          <TypeGlyph size={16} aria-hidden="true" />
          <span>{typeLabel}</span>
        </Fact>
        {post.service ? (
          <Fact onClick={onFilterByCategory ? () => onFilterByCategory(post.service) : null} label={`Show ${post.service} posts`}>
            <IconCategory size={16} aria-hidden="true" />
            <span>{post.service}</span>
          </Fact>
        ) : null}
        {location ? (
          <Fact onClick={onFilterByLocation ? () => onFilterByLocation(location) : null} label={`Show posts at ${location}`}>
            <IconLocation size={16} aria-hidden="true" />
            <span>{location}</span>
          </Fact>
        ) : null}
      </div>

      <Caption content={post.content} onOpenDiscuss={() => openDiscuss?.(post)} isFullView={isFullView} highlight={highlight} />

      {isFullView && (post.feedbackNo || moodSummary) ? (
        <p className={styles.fullMeta}>
          {post.feedbackNo ? <span>Post {post.feedbackNo}</span> : null}
          {post.feedbackNo && moodSummary ? <span aria-hidden="true"> · </span> : null}
          {moodSummary ? <span>Mood: {moodSummary.emoji} {moodSummary.label}</span> : null}
        </p>
      ) : null}

      {mediaItems.length > 0 ? (
        <MediaCarousel
          items={mediaItems}
          className={styles.mediaBlock}
          alt={`Photo attached to ${post.service ?? typeLabel.toLowerCase()} post${location ? ` at ${location}` : ''}`}
        />
      ) : null}

      <div className={styles.actions} role="toolbar" aria-label="Feedback actions">
        <button
          type="button"
          className={`${styles.action} ${styles.raise}`}
          onClick={toggleRaise}
          aria-pressed={raised}
          data-pulse={raisePulse || undefined}
          onAnimationEnd={() => setRaisePulse(false)}
        >
          <IconRaise size={20} weight={raised ? 'fill' : 'regular'} aria-hidden="true" />
          <span className={styles.label}>{raised ? 'Raised' : 'Raise'}</span>
          {raiseCount > 0 ? <span className={styles.count}>{formatCount(raiseCount)}</span> : null}
        </button>

        <button
          type="button"
          className={`${styles.action} ${isDiscussMode ? styles.actionCurrent : ''}`}
          onClick={() => openDiscuss?.(post)}
          aria-current={isDiscussMode ? 'true' : undefined}
        >
          <IconDiscuss size={20} aria-hidden="true" />
          <span className={`${styles.label} ${styles.labelOptional}`}>Discuss</span>
          {post.discuss > 0 ? <span className={styles.count}>{formatCount(post.discuss)}</span> : null}
        </button>

        <Popover
          hoverable
          align="start"
          open={reactsOpen}
          onOpenChange={setReactsOpen}
          panelClassName={styles.reactPopover}
          trigger={(
            <button
              type="button"
              className={`${styles.action} ${reaction ? styles.reacted : ''}`}
              onClick={handleMainReactClick}
              onPointerDown={handlePressStart}
              onPointerUp={handlePressEnd}
              onPointerLeave={handlePressEnd}
              onContextMenu={(e) => e.preventDefault()}
            >
              {activeReaction
                ? <span className={styles.reactionGlyph} aria-hidden="true">{activeReaction.emoji}</span>
                : <IconReact size={20} aria-hidden="true" />}
              <span className={`${styles.label} ${styles.labelOptional}`}>{activeReaction ? activeReaction.label : 'React'}</span>
              {reactCount > 0 ? <span className={styles.count}>{formatCount(reactCount)}</span> : null}
            </button>
          )}
        >
          <p className={styles.reactQuestion}>How do you feel about this?</p>
          <div className={styles.reactList} role="radiogroup" aria-label="Reaction">
            {REACTIONS.map((item) => (
              <button
                key={item.label}
                type="button"
                role="radio"
                aria-checked={reaction === item.emoji}
                className={styles.reactItem}
                onClick={() => {
                  pickReaction(item.emoji);
                  setReactsOpen(false);
                }}
              >
                <span className={styles.reactEmoji} aria-hidden="true">{item.emoji}</span>
                <span className={styles.reactLabel}>{item.label}</span>
              </button>
            ))}
          </div>
        </Popover>

        <Tooltip content="Share">
          <button type="button" className={`${styles.action} ${styles.share}`} aria-label="Share" onClick={handleShare}>
            <IconShare size={20} aria-hidden="true" />
          </button>
        </Tooltip>
      </div>

      {reportOpen ? (
        <ReportModal
          reportSubmitting={reportSubmitting}
          reported={reported}
          selectedReportFlags={selectedReportFlags}
          onClose={closeReportModal}
          onToggleFlag={toggleReportFlag}
          onSubmit={submitReport}
          returnFocusRef={menuButtonRef}
        />
      ) : null}

      {deleteConfirmOpen ? (
        <Dialog
          onClose={() => setDeleteConfirmOpen(false)}
          overlayClassName={styles.modalOverlay}
          className={`${styles.reportModal} ${styles.confirmModal}`}
          role="alertdialog"
          returnFocusRef={menuButtonRef}
        >
          <div className={styles.confirmBody}>
            <DialogTitle asChild>
              <h2 className={styles.confirmTitle}>Delete this feedback?</h2>
            </DialogTitle>
            <p className={styles.deleteConfirmText}>
              It will be removed for everyone, along with its raises and discussion. This can’t be undone.
            </p>
          </div>
          <div className={styles.reportModalActions}>
            <button type="button" className={styles.reportCancelButton} onClick={() => setDeleteConfirmOpen(false)}>
              Cancel
            </button>
            <button type="button" className={styles.deleteConfirmButton} onClick={confirmDelete}>
              Delete
            </button>
          </div>
        </Dialog>
      ) : null}

      <FeedbackTimelineModal
        post={post}
        isOpen={timelineOpen}
        onClose={() => setTimelineOpen(false)}
        isCurrentUser={isCurrentUser}
        rating={localRating}
        onRate={handleRate}
        ratingSaving={ratingSaving}
      />
    </article>
  );
});

FeedCard.displayName = 'FeedCard';

export default FeedCard;
