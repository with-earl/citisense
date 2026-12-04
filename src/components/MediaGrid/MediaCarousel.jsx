import { useMemo, useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { IconBack, IconDelete, IconDisclosure, IconPlay } from '@/components/ui/icons.js';
import { normalizeMediaItems } from '@core/utils/mediaGrid.js';
import { canOptimize } from '@core/utils/image.js';
import MediaLightbox from './MediaLightbox.jsx';
import styles from './MediaGrid.module.css';

export default function MediaCarousel({
  items = [],
  maxItems = 10,
  className = '',
  initialState = null,
  onOpen,
  onRemove,
  paused = false,
  alt = 'Attachment',
}) {
  const mediaItems = useMemo(() => normalizeMediaItems(items, maxItems), [items, maxItems]);
  const [activeIndex, setActiveIndex] = useState(initialState?.index ?? 0);
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  // A single photo keeps its own shape, clamped between 4:5 and 16:9.
  const [ratio, setRatio] = useState(null);
  const videoRef = useRef(null);
  const imageRef = useRef(null);
  
  const total = mediaItems.length;
  const activeItem = mediaItems[Math.min(activeIndex, Math.max(total - 1, 0))];

  // Video never autoplays (§12.3); it only pauses when the parent asks.
  useEffect(() => {
    if (paused && videoRef.current) videoRef.current.pause();
  }, [activeItem, paused]);

  useEffect(() => {
    // Reset playing state when switching items
    setIsPlaying(false);
  }, [activeIndex]);

  if (!activeItem) return null;

  function goPrevious(event) {
    event?.stopPropagation?.();
    setActiveIndex((current) => (current - 1 + total) % total);
  }

  function goNext(event) {
    event?.stopPropagation?.();
    setActiveIndex((current) => (current + 1) % total);
  }

  function handleFullscreen(event) {
    event?.stopPropagation?.();
    setLightboxIndex(activeIndex);
    onOpen?.({ index: activeIndex, item: activeItem });
  }

  return (
    <div
      className={[styles.carousel, className].filter(Boolean).join(' ')}
      style={total === 1 && ratio ? { aspectRatio: ratio } : undefined}
      role="group"
      aria-label={total === 1 ? 'Attached media' : `Attached media, ${activeIndex + 1} of ${total}`}
    >
      <div className={styles.carouselContent}>
        {/* A 64 px copy is enough under a 120 px blur; the full photo loads once, below. */}
        {activeItem.type !== 'video' ? (
          <Image className={styles.blurBg} src={activeItem.src} alt="" fill sizes="64px" unoptimized={!canOptimize(activeItem.src)} aria-hidden="true" />
        ) : null}
        
        <div className={styles.carouselMediaButton}>
          {activeItem.type === 'video' ? (
            <div className={styles.videoWrapper}>
              <video 
                ref={videoRef}
                key={activeItem.src}
                className={styles.media} 
                src={activeItem.src} 
                controls
                playsInline
                muted
                preload="metadata"
                crossOrigin="anonymous"
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                aria-label="Video attachment" 
              />
              {!isPlaying && (
                <button type="button" className={styles.playOverlay} onClick={() => videoRef.current?.play()} aria-label="Play video">
                  <span className={styles.playButton}>
                    <IconPlay size={32} aria-hidden="true" />
                  </span>
                </button>
              )}
            </div>
          ) : (
            <button type="button" className={styles.imageWrapper} onClick={handleFullscreen} aria-label="View photo full screen">
              <Image
                ref={imageRef}
                className={[styles.media, styles.clickable].join(' ')}
                src={activeItem.src}
                width={1600}
                height={1200}
                sizes="(max-width: 768px) 100vw, 680px"
                unoptimized={!canOptimize(activeItem.src)}
                alt={total > 1 ? `${alt} (${activeIndex + 1} of ${total})` : alt}
                onLoad={(event) => {
                  const { naturalWidth: w, naturalHeight: h } = event.currentTarget;
                  if (w && h) setRatio(String(Math.min(16 / 9, Math.max(4 / 5, w / h))));
                }}
              />
            </button>
          )}
        </div>
      </div>

      {onRemove ? (
        <button
          type="button"
          className={styles.removeBtn}
          onClick={(event) => {
            event.stopPropagation();
            onRemove(activeItem.id);
            setActiveIndex((current) => Math.max(0, Math.min(current, total - 2)));
          }}
          aria-label="Remove media"
        >
          <IconDelete size={16} />
        </button>
      ) : null}

      {total > 1 ? (
        <>
          <button type="button" className={`${styles.carouselControl} ${styles.carouselPrevious}`} onClick={goPrevious} aria-label="Previous photo">
            <span className={styles.carouselControlIcon}><IconBack size={20} aria-hidden="true" /></span>
          </button>
          <button type="button" className={`${styles.carouselControl} ${styles.carouselNext}`} onClick={goNext} aria-label="Next photo">
            <span className={styles.carouselControlIcon}><IconDisclosure size={20} aria-hidden="true" /></span>
          </button>
          <div className={styles.carouselDots} aria-hidden="true">
            {mediaItems.map((item, index) => (
              <span
                key={item.id}
                className={`${styles.carouselDot} ${index === activeIndex ? styles.carouselDotActive : ''}`}
              />
            ))}
          </div>
        </>
      ) : null}

      {lightboxIndex != null ? (
        <MediaLightbox
          items={mediaItems}
          index={lightboxIndex}
          onSelect={(nextIndex) => {
            setActiveIndex(nextIndex);
            setLightboxIndex(nextIndex);
          }}
          onClose={() => setLightboxIndex(null)}
        />
      ) : null}
    </div>
  );
}
