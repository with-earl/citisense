import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { IconAttach, IconCategory, IconComplaint, IconCompliment, IconError, IconGallery, IconInfo, IconLocation, IconSuccess, IconSuggestion } from '@/components/ui/icons.js';
import Button from '../ui/Button.jsx';
import { useAuth } from '@core/context/AuthContext.jsx';
import { routes } from '@core/lib/navigation/routes.js';
import { SERVICE_CATEGORY_OPTIONS, URDANETA_BARANGAYS } from '../../constants/index.js';
import { clearFeedbackDraft, loadFeedbackDraft, saveFeedbackDraft } from '@core/services/localState.js';
import { deleteDraftMediaItems, loadDraftMediaItems, saveDraftMediaItems } from '@core/services/draftMediaStore.js';
import { createFeedbackPost } from '@core/services/posts.js';
import { filterAllowedMedia, uploadMediaFiles } from '@core/services/media.js';
import { dedupeMediaItems, getMediaGridModel } from '@core/utils/mediaGrid.js';
import SearchFilterSelect from '../ui/SearchFilterSelect.jsx';
import MediaCarousel from '../MediaGrid/MediaCarousel.jsx';
import { queueToastAfterNavigation } from '../Toast/Toast.jsx';
import Dialog, { DialogTitle } from '../ui/Dialog.jsx';
import { supabase } from '@core/lib/supabase.js';
import { normalizeIncidentLocationLabel } from '@core/utils/location.js';
import { describePersonalInfo, findPersonalInfo } from '@core/utils/personalInfo.js';
import MarkLocationModal from '../MarkLocationModal/MarkLocationModal.jsx';

import styles from '../../views/WriteFeedbackPage/WriteFeedbackPage.module.css';

const INCIDENT_LOCATION_OPTIONS = URDANETA_BARANGAYS.map((b) => ({ value: b, label: b }));

const TYPES = [
  { value: 'complaint', label: 'Complaint', Icon: IconComplaint },
  { value: 'suggestion', label: 'Suggestion', Icon: IconSuggestion },
  { value: 'compliment', label: 'Compliment', Icon: IconCompliment },
];

const MAX_MEDIA_ITEMS = 10;

const INITIAL_FORM = {
  type: 'complaint',
  service: '',
  barangay: '',
  content: '',
};

// Field order on the page; the first invalid one gets focus on submit.
const FIELD_ORDER = ['type', 'content', 'barangay', 'service'];

/** What is missing and how to fix it (design-audit §12.6). Empty object when the form is ready. */
export function validateWriteForm({ selectedTypes, form, markedLocation }) {
  const errors = {};
  if (selectedTypes.length === 0) errors.type = 'Choose at least one type.';
  if (!form.content.trim()) errors.content = 'Describe what happened, so staff know what to look at.';
  if (!URDANETA_BARANGAYS.includes(form.barangay)) errors.barangay = 'Choose where this happened, so the right office gets it.';
  else if (!markedLocation) errors.barangay = 'Pin the spot on the map, so staff can find it.';
  if (!SERVICE_CATEGORY_OPTIONS.some((opt) => opt.value === form.service)) errors.service = 'Choose the service this is about.';
  return errors;
}

function createLocalMediaItems(files = []) {
  return files.map((file, index) => ({
    id: `local-${Date.now()}-${index}-${file.name}`,
    src: URL.createObjectURL(file),
    type: file.type?.startsWith('video/') ? 'video' : 'image',
    file,
    isLocal: true,
    label: file.name,
  }));
}

function createDraftId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }

  return `draft-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

// Autosave (design-audit §12.6): the text fields of a new post, on this device only.
// Photos live in IndexedDB with named drafts, so autosave does not keep them.
const AUTOSAVE_KEY = 'citisense:write-autosave';

function readAutosave() {
  try {
    const saved = JSON.parse(localStorage.getItem(AUTOSAVE_KEY) || 'null');
    return saved?.form ? saved : null;
  } catch {
    return null;
  }
}

function clearAutosave() {
  try { localStorage.removeItem(AUTOSAVE_KEY); } catch { /* storage blocked: nothing saved */ }
}

function hasContent(form, selectedTypes) {
  return Boolean(form.content.trim() || form.service || form.barangay || selectedTypes.length);
}

/** "2:14 pm" today, otherwise "3 Dec, 2:14 pm". */
function formatSavedAt(ms) {
  const date = new Date(ms);
  const time = date.toLocaleTimeString('en-PH', { hour: 'numeric', minute: '2-digit' }).toLowerCase();
  return date.toDateString() === new Date().toDateString()
    ? time
    : `${date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}, ${time}`;
}

function FieldError({ id, children }) {
  if (!children) return null;
  return (
    <p id={id} className={styles.fieldError}>
      <IconError size={16} aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}

function FeedbackComposerModal({
  mounted,
  title,
  body = null,
  actions = null,
  children = null,
  onClose = null,
}) {
  if (!mounted) return null;

  return (
    <Dialog onClose={onClose} overlayClassName={styles.draftModalOverlay} className={styles.draftModalCard}>
      <DialogTitle asChild><div className={styles.draftModalTitle}>{title}</div></DialogTitle>
      {body ? <p className={styles.draftModalBody}>{body}</p> : null}
      {children}
      {actions ? <div className={styles.modalActionRow}>{actions}</div> : null}
    </Dialog>
  );
}

export default function FeedbackComposerPage({ setPage }) {
  const { session, requireAuth } = useAuth();
  const [form, setForm] = useState(INITIAL_FORM);
  const personalInfoHint = useMemo(() => describePersonalInfo(findPersonalInfo(form.content)), [form.content]);
  const [draftName, setDraftName] = useState('');
  const [currentDraftId, setCurrentDraftId] = useState(null);
  const [isDraftModalOpen, setIsDraftModalOpen] = useState(false);
  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const [confirmModal, setConfirmModal] = useState(null);
  const [mounted, setMounted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [errors, setErrors] = useState({});
  const [mediaItems, setMediaItems] = useState([]);

  const [selectedTypes, setSelectedTypes] = useState([]);
  const [mediaDragActive, setMediaDragActive] = useState(false);

  const [shouldFocusLocation, setShouldFocusLocation] = useState(false);
  const [markedLocation, setMarkedLocation] = useState(null);
  const [isMarkLocationModalOpen, setIsMarkLocationModalOpen] = useState(false);
  const mediaRef = useRef(mediaItems);
  const fileInputRef = useRef(null);
  const formRef = useRef(null);
  const searchParams = useSearchParams();
  const isEdit = !!searchParams.get('edit');

  const shortcutProcessed = useRef(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (shortcutProcessed.current) return;
    const shortcut = searchParams.get('shortcut');
    
    if (shortcut === 'media') {
      setTimeout(() => {
        fileInputRef.current?.click();
      }, 1600);
      shortcutProcessed.current = true;
    }

    if (shortcut === 'location') {
      setTimeout(() => {
        setShouldFocusLocation(true);
      }, 1600);
      shortcutProcessed.current = true;
    }
  }, [searchParams]);

  useEffect(() => {
    // Priority 1: Search Params (Mentions/Shortcuts)
    const caption = searchParams.get('caption');
    const shortcut = searchParams.get('shortcut');
    if (caption || shortcut) return;

    // Priority 2: Explicit draft resume only
    const requestedDraftId = searchParams.get('draft');
    if (!requestedDraftId) return;

    const saved = loadFeedbackDraft(requestedDraftId);
    if (!saved) return;

    let cancelled = false;

    async function restoreDraft() {
      const restoredMediaItems = await loadDraftMediaItems(saved);
      if (cancelled) {
        restoredMediaItems.forEach((item) => {
          if (item?.isLocal && item?.src) URL.revokeObjectURL(item.src);
        });
        return;
      }

      setForm({ ...INITIAL_FORM, ...(saved.form ?? {}) });
      setDraftName(String(saved.name ?? ''));
      setCurrentDraftId(saved.id ?? null);
      setSelectedTypes(
        Array.isArray(saved.selectedTypes) && saved.selectedTypes.length > 0
          ? saved.selectedTypes
          : [saved.form?.type].filter(Boolean),
      );
      setMediaItems(restoredMediaItems);
    }

    restoreDraft();

    return () => {
      cancelled = true;
    };
  }, [searchParams]);

  useEffect(() => {
    const editPostId = searchParams.get('edit');
    if (!editPostId) return undefined;

    let cancelled = false;

    async function restoreEdit() {
      if (editPostId.startsWith('demo-')) {
        const { listDemoPosts } = await import('@core/services/demoPosts.js');
        const demoPosts = listDemoPosts();
        const post = demoPosts.find(p => p.id === editPostId);
        if (cancelled) return;
        if (post) {
          setForm({
            type: post.type || 'complaint',
            service: post.service || '',
            barangay: post.barangay || '',
            content: post.content || '',
          });
          setSelectedTypes([post.type].filter(Boolean));
          setMediaItems(
            [post.imageUrl, ...(post.images || [])]
              .filter(Boolean)
              .map((src, i) => ({ id: `existing-${i}`, src, isLocal: false }))
          );
        }
      } else {
        const { supabase } = await import('@core/lib/supabase.js');
        if (!supabase) return;
        const { data: post, error } = await supabase
          .from('feedbacks')
          .select('*')
          .eq('id', editPostId)
          .single();

        if (cancelled) return;
        if (post && !error) {
          setForm({
            type: post.type || 'complaint',
            service: post.service || '',
            barangay: normalizeIncidentLocationLabel(post.incident_location || post.barangay || '') || '',
            content: post.caption || '',
          });
          setSelectedTypes([post.type].filter(Boolean));
          setMediaItems(
            [post.image_url, ...(post.image_urls || [])]
              .filter(Boolean)
              .map((src, i) => ({ id: `existing-${i}`, src, isLocal: false }))
          );
        }
      }
    }

    restoreEdit();

    return () => {
      cancelled = true;
    };
  }, [searchParams]);

  useEffect(() => {
    const previous = mediaRef.current;
    const currentIds = new Set(mediaItems.map((item) => item.id));
    previous.forEach((item) => {
      if (item.isLocal && !currentIds.has(item.id)) URL.revokeObjectURL(item.src);
    });
    mediaRef.current = mediaItems;
  }, [mediaItems]);

  useEffect(() => () => {
    mediaRef.current.forEach((item) => {
      if (item.isLocal) URL.revokeObjectURL(item.src);
    });
  }, []);

  // Always start fresh when entering write mode (no edit/draft/caption params)
  useEffect(() => {
    const editPostId = searchParams.get('edit');
    const draftId = searchParams.get('draft');
    const caption = searchParams.get('caption');
    if (!editPostId && !draftId && !caption) {
      setForm(INITIAL_FORM);
      setSelectedTypes([]);
      setCurrentDraftId(null);
      setMediaItems((current) => {
        current.forEach((item) => { if (item.isLocal) URL.revokeObjectURL(item.src); });
        return [];
      });
    }
  }, [searchParams]);


  const mediaModel = useMemo(() => getMediaGridModel(mediaItems, MAX_MEDIA_ITEMS), [mediaItems]);

  // A new post (no edit, draft or caption in the URL) may continue an autosaved one.
  const isFreshWrite = !searchParams.get('edit') && !searchParams.get('draft') && !searchParams.get('caption');
  const [autosaveOffer, setAutosaveOffer] = useState(null);
  const [autosavedAt, setAutosavedAt] = useState(null);

  useEffect(() => {
    if (!isFreshWrite) return;
    const saved = readAutosave();
    if (saved && hasContent(saved.form, saved.selectedTypes ?? [])) setAutosaveOffer(saved);
  }, [isFreshWrite]);

  // Save a moment after typing stops; not while the offer to continue is still open.
  useEffect(() => {
    if (!isFreshWrite || autosaveOffer || !hasContent(form, selectedTypes)) return undefined;
    const timer = window.setTimeout(() => {
      const savedAt = Date.now();
      try {
        localStorage.setItem(AUTOSAVE_KEY, JSON.stringify({ form, selectedTypes, savedAt }));
        setAutosavedAt(savedAt);
      } catch { /* storage full or blocked: the form still works, just without autosave */ }
    }, 1200);
    return () => window.clearTimeout(timer);
  }, [form, selectedTypes, isFreshWrite, autosaveOffer]);

  function continueAutosave() {
    setForm({ ...INITIAL_FORM, ...autosaveOffer.form });
    setSelectedTypes(autosaveOffer.selectedTypes ?? []);
    setAutosaveOffer(null);
  }

  function discardAutosave() {
    clearAutosave();
    setAutosaveOffer(null);
  }

  // Once an error shows, re-check as the user fixes it so it clears straight away (§12.6).
  useEffect(() => {
    setErrors((current) => {
      if (Object.keys(current).length === 0) return current;
      const next = validateWriteForm({ selectedTypes, form, markedLocation });
      return Object.fromEntries(Object.keys(current).filter((key) => next[key]).map((key) => [key, next[key]]));
    });
  }, [selectedTypes, form, markedLocation]);

  function toggleType(typeValue) {
    setSelectedTypes((current) => {
      const next = current.includes(typeValue)
        ? current.filter((item) => item !== typeValue)
        : [...current, typeValue];
      // The first selected type in TYPES order is the one shown on the card.
      const primary = TYPES.find((type) => next.includes(type.value))?.value;
      if (primary) updateField('type', primary);
      return next;
    });
  }

  async function handleNext() {
    setBusy(true);
    setSubmitError('');

    try {
      await submit();
    } catch {
      setBusy(false);
      setSubmitError("Couldn't send your post. Check your connection and try again.");
    }
  }

  function updateField(field, value) {
    setSubmitError('');
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function openSaveDraftModal() {
    setIsDraftModalOpen(true);
  }

  function closeSaveDraftModal() {
    setIsDraftModalOpen(false);
  }

  function closeConfirmModal() {
    setConfirmModal(null);
  }

  async function saveDraft() {
    const trimmedName = draftName.trim();
    if (!trimmedName || isSavingDraft) return;

    setIsSavingDraft(true);
    const draftId = createDraftId();

    try {
      const persistedMediaItems = await saveDraftMediaItems(draftId, mediaItems);
      saveFeedbackDraft(form, trimmedName, {
        id: draftId,
        selectedTypes,
        mediaItems: persistedMediaItems,
      });
    } catch {
      clearFeedbackDraft(draftId);
      setIsSavingDraft(false);
      setIsDraftModalOpen(false);
      setSubmitError("Couldn't save the draft. Try again.");
      return;
    }

    clearAutosave();
    setIsDraftModalOpen(false);
    setConfirmModal(null);
    setIsSavingDraft(false);
    queueToastAfterNavigation('Draft saved', {
      type: 'info',
      duration: 2600,
      navigateTo: routes.profileDrafts,
    });
    window.dispatchEvent(new CustomEvent('citicontrol:trigger-loader'));
    setPage?.('back');
    window.setTimeout(() => {
      window.dispatchEvent(new CustomEvent('citisense:flush-pending-toasts'));
    }, 220);
  }

  function resetForm() {
    clearAutosave();
    setForm(INITIAL_FORM);
    setDraftName('');
    setCurrentDraftId(null);
    setSelectedTypes([]);
    setSubmitError('');
    setErrors({});
    setMediaItems((current) => {
      current.forEach((item) => {
        if (item.isLocal) URL.revokeObjectURL(item.src);
      });
      return [];
    });
    if (currentDraftId) {
      clearFeedbackDraft(currentDraftId);
      deleteDraftMediaItems(currentDraftId).catch(() => {});
    }
  }

  function addMediaFiles(files) {
    const incoming = filterAllowedMedia(files).slice(0, MAX_MEDIA_ITEMS);

    if (incoming.length === 0) return;

    setMediaItems((current) => {
      const slotsLeft = Math.max(0, MAX_MEDIA_ITEMS - current.length);
      if (slotsLeft === 0) return current;
      const nextItems = createLocalMediaItems(incoming.slice(0, slotsLeft));
      return [...current, ...nextItems];
    });
  }

  function handleMediaPick(event) {
    addMediaFiles(event.target.files);

    event.target.value = '';
  }

  function handleMediaDrop(event) {
    event.preventDefault();
    setMediaDragActive(false);
    if (mediaItems.length >= MAX_MEDIA_ITEMS) return;
    addMediaFiles(event.dataTransfer.files);
  }

  function removeMediaItem(itemId) {
    setMediaItems((current) => {
      const target = current.find((item) => item.id === itemId);
      if (target?.isLocal) URL.revokeObjectURL(target.src);
      return current.filter((item) => item.id !== itemId);
    });
  }

  function handleBackOrDiscard() {
    if (form.content.trim() || form.service || form.barangay || mediaItems.length > 0) {
      setConfirmModal('discard');
      return;
    }
    window.dispatchEvent(new CustomEvent('citicontrol:trigger-loader'));
    setPage?.('feed');
  }

  function confirmDiscard() {
    resetForm();
    setConfirmModal(null);
    window.dispatchEvent(new CustomEvent('citicontrol:trigger-loader'));
    setPage?.('feed');
  }

  async function submit() {
    let uploadedUrls = [];
    const localFiles = mediaItems.filter((item) => item.isLocal && item.file).map((item) => item.file);
    if (localFiles.length > 0) {
      const uploadResult = await uploadMediaFiles(localFiles, {
        ownerId: session?.user?.id ?? 'anonymous',
        folder: 'feedback',
      });

      if (uploadResult.error) {
        setBusy(false);
        setSubmitError(uploadResult.error.message ?? "Couldn't upload your photos or videos. Try again.");
        return;
      }
      uploadedUrls = uploadResult.data ?? [];
    }

    const retainedUrls = mediaItems.filter((item) => !item.isLocal).map((item) => item.src);
    const imageUrls = dedupeMediaItems([...retainedUrls, ...uploadedUrls]).slice(0, MAX_MEDIA_ITEMS);

    const editPostId = searchParams.get('edit');

    if (editPostId) {
      if (editPostId.startsWith('demo-')) {
        const { updateDemoPost } = await import('@core/services/demoPosts.js');
        updateDemoPost(editPostId, {
          content: form.content.trim(),
          type: form.type,
          service: form.service,
          barangay: form.barangay,
          location: form.barangay,
          imageUrl: imageUrls[0] ?? null,
          images: imageUrls.slice(1),
        });
      } else {
        if (!supabase) {
          setBusy(false);
          setSubmitError('Posting is not available right now.');
          return;
        }

        const { error } = await supabase
          .from('feedbacks')
          .update({
            caption: form.content.trim(),
            type: form.type,
            service: form.service,
            incident_location: form.barangay,
            image_url: imageUrls[0] ?? null,
            image_urls: imageUrls.slice(1),
          })
          .eq('id', editPostId);

        if (error) {
          setBusy(false);
          setSubmitError(error.message ?? "Couldn't save your changes. Try again.");
          return;
        }

        // Fire AI mood prediction in background — does not block save
        fetch('/api/feedback-ai', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ task: 'mood_prediction', content: form.content.trim() }),
        })
          .then((r) => r.json().catch(() => null))
          .then((prediction) => {
            if (prediction && !prediction.error) {
              supabase.from('feedbacks').update({
                predicted_mood: prediction.mood,
                predicted_mood_confidence: prediction.confidence,
                prediction_model_version: prediction.prediction_model_version || prediction.source,
              }).eq('id', editPostId).then(() => {});
            }
          })
          .catch(() => {});
      }

      queueToastAfterNavigation('Changes saved', { type: 'success', duration: 2600 });
      window.dispatchEvent(new CustomEvent('citicontrol:trigger-loader'));
      setPage?.('back');
      window.setTimeout(() => {
        window.dispatchEvent(new CustomEvent('citisense:flush-pending-toasts'));
      }, 220);
      return;
    }

    const payload = {
      userId: session?.user?.id,
      content: form.content.trim(),
      type: form.type,
      service: form.service,
      barangay: form.barangay,
      location: form.barangay,
      coordinates: markedLocation ? { latitude: markedLocation.latitude, longitude: markedLocation.longitude } : null,
      imageUrl: imageUrls[0] ?? null,
      imageUrls: imageUrls.slice(1),
      profile: {
        username: session?.user?.user_metadata?.username,
        avatar: session?.user?.user_metadata?.avatar,
      },
      flags: [],
    };

    const result = await createFeedbackPost(payload);

    if (result.error) {
      setBusy(false);
      setSubmitError(result.error.message ?? "Couldn't send your post. Try again.");
      return;
    }

    if (currentDraftId) {
      clearFeedbackDraft(currentDraftId);
      deleteDraftMediaItems(currentDraftId).catch(() => {});
    }

    clearAutosave();
    queueToastAfterNavigation('Posted', { type: 'success', duration: 2600 });
    window.dispatchEvent(new CustomEvent('citicontrol:trigger-loader'));
    setPage?.('feed');
    window.setTimeout(() => {
      window.dispatchEvent(new CustomEvent('citisense:flush-pending-toasts'));
    }, 220);
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (busy) return;

    const nextErrors = validateWriteForm({ selectedTypes, form, markedLocation });
    setErrors(nextErrors);
    const firstInvalid = FIELD_ORDER.find((field) => nextErrors[field]);
    if (firstInvalid) {
      const field = formRef.current?.querySelector(`[data-field="${firstInvalid}"]`);
      (field?.querySelector('input, textarea') ?? field?.querySelector('button'))?.focus();
      return;
    }

    requireAuth(handleNext, 'Sign in to post.');
  }

  const errorId = (field) => (errors[field] ? `write-${field}-error` : undefined);

  return (
    <div className={styles.page}>
      <form ref={formRef} className={styles.form} onSubmit={handleSubmit} noValidate>
        {autosaveOffer ? (
          <section className={styles.autosaveOffer} aria-label="Unsent post">
            <p>
              Continue your post from {formatSavedAt(autosaveOffer.savedAt)}?
              <span> Photos and videos need to be added again.</span>
            </p>
            <div className={styles.autosaveActions}>
              <Button variant="primary" type="button" onClick={continueAutosave}>Continue</Button>
              <Button variant="secondary" type="button" onClick={discardAutosave}>Start over</Button>
            </div>
          </section>
        ) : null}
        <header className={styles.header}>
          <h1>{isEdit ? 'Edit post' : 'Write a post'}</h1>
          <p>
            {isEdit
              ? 'Change the details and save. Your post goes back for review.'
              : 'Tell the city what you saw. Clear details help staff verify and route it faster.'}
          </p>
        </header>

        <fieldset className={styles.field} data-field="type" aria-describedby={errorId('type')}>
          <legend className={styles.label}>Type</legend>
          <p className={styles.helper}>Choose one or more.</p>
          <div className={styles.chips}>
            {TYPES.map((type) => (
              <button
                key={type.value}
                type="button"
                className={styles.chip}
                onClick={() => toggleType(type.value)}
                aria-pressed={selectedTypes.includes(type.value)}
              >
                <type.Icon size={16} aria-hidden="true" />
                <span>{type.label}</span>
              </button>
            ))}
          </div>
          <FieldError id="write-type-error">{errors.type}</FieldError>
        </fieldset>

        <div className={styles.field} data-field="content">
          <label htmlFor="write-content" className={styles.label}>What happened?</label>
          <textarea
            id="write-content"
            className={styles.textarea}
            value={form.content}
            onChange={(e) => updateField('content', e.target.value)}
            placeholder="Describe what you saw, when, and how it affects people"
            aria-invalid={errors.content ? true : undefined}
            aria-describedby={[personalInfoHint ? 'write-privacy-hint' : '', errorId('content') ?? ''].filter(Boolean).join(' ') || undefined}
          />
          {personalInfoHint ? (
            <p id="write-privacy-hint" className={styles.privacyHint} role="status">
              <IconInfo size={16} aria-hidden="true" />
              <span>{personalInfoHint}</span>
            </p>
          ) : null}
          <FieldError id="write-content-error">{errors.content}</FieldError>
        </div>

        <div className={styles.field} data-field="barangay">
          <div className={styles.labelRow}>
            <span className={styles.label}>Where</span>
            <Button variant="link" size="sm" type="button" onClick={() => setIsMarkLocationModalOpen(true)}>
              {markedLocation ? <IconSuccess size={16} aria-hidden="true" /> : <IconLocation size={16} aria-hidden="true" />}
              {markedLocation ? 'Pinned on map' : 'Pin on map'}
            </Button>
          </div>
          <SearchFilterSelect
            value={form.barangay}
            onChange={(value) => updateField('barangay', value)}
            options={INCIDENT_LOCATION_OPTIONS}
            placeholder="Select incident location"
            icon={IconLocation}
            emptyValue=""
            fill
            autoFocus={shouldFocusLocation}
            invalid={!!errors.barangay}
            describedBy={errorId('barangay')}
          />
          <FieldError id="write-barangay-error">{errors.barangay}</FieldError>
        </div>

        <div className={styles.field} data-field="service">
          <span className={styles.label}>Service category</span>
          <SearchFilterSelect
            value={form.service}
            onChange={(value) => updateField('service', value)}
            options={SERVICE_CATEGORY_OPTIONS}
            placeholder="Select service category"
            icon={IconCategory}
            emptyValue=""
            fill
            invalid={!!errors.service}
            describedBy={errorId('service')}
          />
          <FieldError id="write-service-error">{errors.service}</FieldError>
        </div>

        <div className={styles.field}>
          <span className={styles.label}>Evidence <span className={styles.optional}>(optional)</span></span>
          <p className={styles.helper}>Photos help staff verify faster. Up to 10 photos or videos; videos up to 50 MB.</p>
          {mediaModel.total > 0 ? (
            <MediaCarousel className={styles.mediaPreview} items={mediaItems} onRemove={removeMediaItem} />
          ) : null}
          {/* Drag and drop only where there is a mouse (§11.3); touch uses the button. */}
          {mediaItems.length < MAX_MEDIA_ITEMS ? (
            // eslint-disable-next-line jsx-a11y/no-static-element-interactions -- drop target only; the Add button is the accessible path
            <div
              className={`${styles.dropZone} ${mediaDragActive ? styles.dropZoneActive : ''}`}
              onDragEnter={(event) => { event.preventDefault(); setMediaDragActive(true); }}
              onDragOver={(event) => { event.preventDefault(); setMediaDragActive(true); }}
              onDragLeave={(event) => {
                if (event.currentTarget.contains(event.relatedTarget)) return;
                setMediaDragActive(false);
              }}
              onDrop={handleMediaDrop}
            >
              <IconGallery size={20} aria-hidden="true" />
              <span>Drop photos or videos here</span>
            </div>
          ) : null}
          <label className={styles.addMedia}>
            <IconAttach size={20} aria-hidden="true" />
            <span>Add photos or video</span>
            <span className={styles.mediaCount}>{mediaItems.length}/{MAX_MEDIA_ITEMS}</span>
            <input
              ref={fileInputRef}
              className={styles.fileInput}
              type="file"
              accept="image/*,video/*"
              multiple
              onChange={handleMediaPick}
            />
          </label>
        </div>

        {submitError ? (
          <p className={styles.formError} role="alert">
            <IconError size={16} aria-hidden="true" />
            <span>{submitError}</span>
          </p>
        ) : null}

        <div className={styles.footer}>
          <p className={styles.autosaveStatus} role="status">
            {autosavedAt ? `Draft saved on this device at ${formatSavedAt(autosavedAt)}` : ''}
          </p>
          <Button variant="link" type="button" className={styles.discard} onClick={handleBackOrDiscard}>
            Discard
          </Button>
          {!isEdit ? (
            <Button variant="secondary" type="button" onClick={openSaveDraftModal}>Save draft</Button>
          ) : null}
          <Button variant="primary" type="submit" loading={busy} loadingLabel={isEdit ? 'Saving…' : 'Posting…'}>
            {isEdit ? 'Save changes' : 'Post'}
          </Button>
        </div>
      </form>

      {isDraftModalOpen ? (
        <FeedbackComposerModal
          mounted={mounted}
          title="Name this draft"
          onClose={closeSaveDraftModal}
        >
          <div className={styles.draftModalRow}>
            <input
              className={styles.draftNameInput}
              type="text"
              value={draftName}
              onChange={(event) => setDraftName(event.target.value)}
              placeholder="Draft name"
              aria-label="Draft name"
              autoFocus
            />
            <Button variant="primary" type="button" onClick={saveDraft} disabled={!draftName.trim()} loading={isSavingDraft} loadingLabel="Saving…">
              Save
            </Button>
          </div>
        </FeedbackComposerModal>
      ) : null}

      {confirmModal === 'discard' ? (
        <FeedbackComposerModal
          mounted={mounted}
          title={isEdit ? 'Discard changes?' : 'Discard this post?'}
          body={isEdit
            ? 'Your unsaved changes will be lost. Your original post stays as it was.'
            : "What you've written will be removed. This can't be undone."}
          onClose={closeConfirmModal}
          actions={(
            <>
              <Button variant="secondary" type="button" onClick={closeConfirmModal}>Keep editing</Button>
              <Button variant="destructive" type="button" onClick={confirmDiscard}>Discard</Button>
            </>
          )}
        />
      ) : null}

      <MarkLocationModal
        open={isMarkLocationModalOpen}
        onClose={() => setIsMarkLocationModalOpen(false)}
        onConfirm={(location) => {
          setMarkedLocation(location);
          setIsMarkLocationModalOpen(false);
        }}
        initialLocation={markedLocation}
      />
    </div>
  );
}
