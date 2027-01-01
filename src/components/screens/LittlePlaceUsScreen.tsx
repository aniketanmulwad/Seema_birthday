import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  ChevronLeft,
  ChevronRight,
  Heart,
  Maximize2,
  Play,
  RotateCcw,
  X,
} from 'lucide-react';
import { useBirthdayContent } from '../../context/ContentContext';
import { UsGalleryFrameSize, UsLetterBlock, UsMemoryPhoto } from '../../data/birthdayContent';
import { ScreenId } from '../../types';

interface LittlePlaceUsScreenProps {
  onNavigate: (screen: ScreenId) => void;
  onTriggerBurst: (variant: 'confetti' | 'hearts') => void;
  isPreview?: boolean;
  showPlaySongFallback?: boolean;
  onPlaySong?: () => void;
  activeMemoryId?: string | null;
  onActiveMemoryChange?: (id: string | null) => void;
}

interface LightboxItem {
  id: string;
  image: string;
  alt: string;
  caption: string;
  note?: string;
  stamp?: string;
}

const BotanicalDivider: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div
    className={`flex items-center justify-center gap-3 text-[#c97e95] ${className}`}
    aria-hidden="true"
  >
    <span className="h-px w-12 bg-gradient-to-r from-transparent via-[#e2b6c3] to-[#d69aac] sm:w-20" />
    <svg
      width="28"
      height="16"
      viewBox="0 0 28 16"
      fill="none"
      className="shrink-0 opacity-85"
    >
      <path
        d="M14 14C14 9.5 10.5 6 5 5C6.2 9.5 9.6 12.6 14 14Z"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="rgba(244, 206, 218, 0.45)"
      />
      <path
        d="M14 14C14 9.5 17.5 6 23 5C21.8 9.5 18.4 12.6 14 14Z"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="rgba(244, 206, 218, 0.45)"
      />
      <path
        d="M14 14V2.5"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
      <circle cx="14" cy="2.5" r="1.4" fill="#d6b17e" />
    </svg>
    <span className="h-px w-12 bg-gradient-to-l from-transparent via-[#e2b6c3] to-[#d69aac] sm:w-20" />
  </div>
);

interface JournalPhotoProps {
  src: string;
  alt: string;
  aspectClass: string;
  emptyHint: string;
  label?: string;
  imgClassName?: string;
  loading?: 'lazy' | 'eager';
}

const JournalPhoto: React.FC<JournalPhotoProps> = ({
  src,
  alt,
  aspectClass,
  emptyHint,
  label,
  imgClassName = '',
  loading = 'lazy',
}) => {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const trimmed = src.trim();
  const showImage = Boolean(trimmed) && failedSrc !== trimmed;

  return (
    <div
      className={`relative w-full overflow-hidden rounded-[2px] bg-[#f8eff1] ${aspectClass}`}
    >
      {showImage ? (
        <img
          src={trimmed}
          alt={alt || label || 'Saved photograph'}
          referrerPolicy="no-referrer"
          loading={loading}
          onError={() => setFailedSrc(trimmed)}
          className={`h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] ${imgClassName}`}
        />
      ) : (
        <div className="paper-grain relative flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#fdf8f9] via-[#f9eff2] to-[#f4e4e9] px-5 text-center">
          {/* Delicate photo corner ticks */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-3.5 left-3.5 h-3.5 w-3.5 border-t border-l border-[#cfa0ae]/70"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-3.5 right-3.5 h-3.5 w-3.5 border-t border-r border-[#cfa0ae]/70"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-3.5 left-3.5 h-3.5 w-3.5 border-b border-l border-[#cfa0ae]/70"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-3.5 right-3.5 h-3.5 w-3.5 border-b border-r border-[#cfa0ae]/70"
          />
          <Camera className="mb-2.5 h-5 w-5 text-[#be7d91]" strokeWidth={1.5} />
          <p className="font-hand text-[22px] leading-tight text-[#8f4c62] sm:text-[24px]">
            {emptyHint}
          </p>
          {label && (
            <p className="mt-1 text-[12px] tracking-[0.14em] text-[#a0707f] uppercase tabular-nums">
              {label}
            </p>
          )}
        </div>
      )}
    </div>
  );
};

function getGalleryAspectClass(size: UsGalleryFrameSize): string {
  switch (size) {
    case 'wide':
      return 'aspect-[16/10] sm:aspect-[16/9]';
    case 'portrait':
      return 'aspect-[4/5]';
    case 'compact':
      return 'aspect-[4/3]';
    case 'square':
    default:
      return 'aspect-square';
  }
}

function computeGallerySpans(photos: UsMemoryPhoto[]): string[] {
  const spans: string[] = new Array(photos.length).fill('md:col-span-6');
  let i = 0;

  while (i < photos.length) {
    const current = photos[i];
    if (current.size === 'wide') {
      spans[i] = 'md:col-span-12';
      i += 1;
      continue;
    }

    const next = photos[i + 1];
    if (next && next.size !== 'wide') {
      // Check for a harmonious portrait + compact/square row
      if (current.size === 'portrait' && next.size === 'compact') {
        spans[i] = 'md:col-span-5';
        spans[i + 1] = 'md:col-span-7';
      } else if (current.size === 'compact' && next.size === 'portrait') {
        spans[i] = 'md:col-span-7';
        spans[i + 1] = 'md:col-span-5';
      } else {
        spans[i] = 'md:col-span-6';
        spans[i + 1] = 'md:col-span-6';
      }
      i += 2;
      continue;
    }

    // Single trailing non-wide item centers gracefully with no orphaned void
    spans[i] =
      current.size === 'portrait'
        ? 'md:col-span-6 md:col-start-4'
        : 'md:col-span-8 md:col-start-3';
    i += 1;
  }

  return spans;
}

function formatMetaParts(...parts: (string | undefined)[]): string {
  return parts
    .map((p) => (p ?? '').trim())
    .filter(Boolean)
    .join(' · ');
}

const COVER_POSITION_CLASSES: Record<string, string> = {
  '50% 0%': 'object-top',
  '50% 20%': 'object-[50%_20%]',
  '50% 35%': 'object-[50%_35%]',
  '50% 50%': 'object-center',
  '50% 58%': 'object-[50%_58%]',
  '50% 65%': 'object-[50%_65%]',
  '50% 80%': 'object-[50%_80%]',
  '50% 95%': 'object-[50%_95%]',
  '50% 100%': 'object-bottom',
};

function getCoverPositionClass(position?: string): string {
  if (!position) return 'object-center';
  return COVER_POSITION_CLASSES[position.trim()] ?? 'object-center';
}

export const LittlePlaceUsScreen: React.FC<LittlePlaceUsScreenProps> = ({
  onNavigate,
  onTriggerBurst,
  isPreview = false,
  showPlaySongFallback = false,
  onPlaySong,
  activeMemoryId,
  onActiveMemoryChange,
}) => {
  const { content } = useBirthdayContent();
  const us = content.littlePlaceUs;
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [internalMemoryId, setInternalMemoryId] = useState<string | null>(null);
  const isControlled = activeMemoryId !== undefined;
  const currentMemoryId = isControlled ? activeMemoryId : internalMemoryId;

  const [lightboxItems, setLightboxItems] = useState<LightboxItem[]>([]);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const memories = us.memories ?? [];
  const selectedMemoryIndex = useMemo(() => {
    if (!currentMemoryId) return -1;
    return memories.findIndex((m) => m.id === currentMemoryId);
  }, [currentMemoryId, memories]);

  const selectedMemory =
    selectedMemoryIndex >= 0 ? memories[selectedMemoryIndex] : null;

  const setMemoryId = useCallback(
    (id: string | null) => {
      if (isControlled) {
        onActiveMemoryChange?.(id);
      } else {
        setInternalMemoryId(id);
        onActiveMemoryChange?.(id);
      }
      setLightboxIndex(null);

      // Scroll smoothly to top of the journal (works both inside main page & editor preview)
      if (isPreview) {
        containerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [isControlled, isPreview, onActiveMemoryChange]
  );

  // If the currently viewed memory was removed in the editor, return cleanly to main letter
  useEffect(() => {
    if (currentMemoryId && selectedMemoryIndex === -1) {
      if (isControlled) {
        onActiveMemoryChange?.(null);
      } else {
        setInternalMemoryId(null);
      }
    }
  }, [currentMemoryId, isControlled, onActiveMemoryChange, selectedMemoryIndex]);

  // Single top Polaroid letter photo for Lightbox
  const openLetterTopLightbox = () => {
    const photo = us.letterPhoto;
    if (!photo) return;
    setLightboxItems([
      {
        id: 'letter-top-photo',
        image: photo.image,
        alt: photo.alt || photo.caption || us.letterSalutation || 'Letter photograph',
        caption: photo.caption || '',
        stamp: us.heading,
      },
    ]);
    setLightboxIndex(0);
  };

  const openMemoryLightbox = (photoIndex: number, includeCover = false) => {
    if (!selectedMemory) return;
    const galleryItems: LightboxItem[] = selectedMemory.photos.map((photo, idx) => ({
      id: photo.id,
      image: photo.image,
      alt: photo.alt || photo.caption || `${selectedMemory.title} photo ${idx + 1}`,
      caption: photo.caption,
      note: photo.note,
      stamp: photo.stamp || `${us.photoPrefix} ${String(idx + 1).padStart(2, '0')}`,
    }));

    if (includeCover && selectedMemory.coverImage.trim()) {
      const existingIdx = galleryItems.findIndex(
        (item) => item.image.trim() === selectedMemory.coverImage.trim()
      );
      if (existingIdx >= 0) {
        setLightboxItems(galleryItems);
        setLightboxIndex(existingIdx);
        return;
      }
      setLightboxItems([
        {
          id: `${selectedMemory.id}-cover`,
          image: selectedMemory.coverImage,
          alt: selectedMemory.coverAlt || selectedMemory.title,
          caption: selectedMemory.title,
          note: selectedMemory.introStory,
          stamp: formatMetaParts(
            `${us.memoryPrefix} ${selectedMemory.number}`,
            selectedMemory.date
          ),
        },
        ...galleryItems,
      ]);
      setLightboxIndex(0);
      return;
    }

    setLightboxItems(galleryItems);
    setLightboxIndex(photoIndex);
  };

  // Keyboard controls for Lightbox
  useEffect(() => {
    if (lightboxIndex === null || lightboxItems.length === 0) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
      } else if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % lightboxItems.length
        );
      } else if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + lightboxItems.length) % lightboxItems.length
        );
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxIndex, lightboxItems.length]);

  const activeLightboxItem =
    lightboxIndex !== null ? lightboxItems[lightboxIndex] ?? null : null;

  const renderLetterBlock = (block: UsLetterBlock) => {
    const labelText = (block.label ?? '').trim();

    return (
      <div
        key={block.id}
        className="mx-auto max-w-[64ch] space-y-2.5 text-center sm:text-left"
      >
        {labelText && (
          <p className="text-[12px] font-medium tracking-[0.22em] text-[#a66076] uppercase">
            {labelText}
          </p>
        )}
        <p className="whitespace-pre-line font-serif text-[21px] leading-[1.86] text-[#45232f] sm:text-[23px]">
          {block.text}
        </p>
      </div>
    );
  };

  // Dedicated Individual Memory Chapter View
  if (selectedMemory) {
    const prevIndex = (selectedMemoryIndex - 1 + memories.length) % memories.length;
    const nextIndex = (selectedMemoryIndex + 1) % memories.length;
    const prevMemory = memories[prevIndex];
    const nextMemory = memories[nextIndex];
    const spans = computeGallerySpans(selectedMemory.photos);
    const storyParagraphs = selectedMemory.longStory
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean);

    return (
      <div
        ref={containerRef}
        className="animate-screen-enter relative min-h-[calc(100svh-72px)] px-4 pt-6 pb-24 sm:px-6 md:px-10 md:pt-10"
      >
        <div className="mx-auto max-w-5xl space-y-12 md:space-y-16">
          {/* Top Chapter Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#edd9df] pb-5">
            <button
              type="button"
              onClick={() => setMemoryId(null)}
              className="inline-flex min-h-[42px] shrink-0 cursor-pointer items-center gap-2 rounded-full border border-[#e6c5cf] bg-white/85 px-4 py-2 text-[15px] font-medium text-[#7b3149] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#d59fb0] hover:bg-white whitespace-nowrap"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>{us.backToMemoriesLabel}</span>
            </button>

            <p className="text-[13px] font-medium tracking-[0.2em] text-[#9b5e72] uppercase tabular-nums">
              {`${us.memoryPrefix} ${selectedMemory.number} ${us.counterOfLabel} ${String(
                memories.length
              ).padStart(2, '0')}`}
            </p>
          </div>

          {/* Editorial Chapter Header + Featured Print */}
          <header className="space-y-8 text-center">
            <div className="mx-auto max-w-2xl space-y-4">
              <p className="text-[13px] font-medium tracking-[0.2em] text-[#a45c73] uppercase tabular-nums">
                {formatMetaParts(
                  `${us.chapterPrefix} ${selectedMemory.number}`,
                  selectedMemory.date,
                  selectedMemory.location
                )}
              </p>
              <h1 className="font-serif text-[clamp(2.4rem,5.4vw,4.15rem)] leading-[1.08] font-medium tracking-[-0.015em] text-[#3a1d27] [text-wrap:balance]">
                {selectedMemory.title}
              </h1>
              {selectedMemory.introStory.trim() && (
                <p className="mx-auto max-w-[58ch] font-serif text-[21.5px] leading-[1.72] text-[#663d4b] italic sm:text-[23.5px]">
                  {selectedMemory.introStory}
                </p>
              )}
            </div>

            {/* Featured Cover Frame */}
            <div className="mx-auto max-w-md sm:max-w-lg">
              <button
                type="button"
                onClick={() => openMemoryLightbox(0, true)}
                aria-label={`Open featured photo for ${selectedMemory.title}`}
                className="group block w-full cursor-pointer rounded-[4px] border border-[#eedbe1] bg-white p-2.5 shadow-keepsake transition-all duration-300 hover:shadow-polaroid-hover sm:p-4"
              >
                <div className="relative overflow-hidden">
                  <JournalPhoto
                    src={selectedMemory.coverImage}
                    alt={selectedMemory.coverAlt || selectedMemory.title}
                    aspectClass="aspect-[4/5]"
                    emptyHint={us.emptyPhotoHint}
                    label={`${us.memoryPrefix} ${selectedMemory.number}`}
                    imgClassName={getCoverPositionClass(selectedMemory.coverPosition)}
                    loading="eager"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-3 bottom-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/88 text-[#8f304d] opacity-0 shadow-xs backdrop-blur-xs transition-opacity duration-300 group-hover:opacity-100"
                  >
                    <Maximize2 className="h-4 w-4" />
                  </span>
                </div>
              </button>
            </div>
          </header>

          {/* Dynamic Multi-Size Photo Gallery */}
          <section className="space-y-8">
            <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[#edd9df] pb-3">
              <h2 className="font-serif text-[26px] font-medium text-[#3a1d27] sm:text-[32px]">
                {us.gallerySectionLabel}
              </h2>
              <p className="text-[13px] font-medium tracking-[0.18em] text-[#9b5e72] uppercase tabular-nums">
                {selectedMemory.photos.length}{' '}
                {selectedMemory.photos.length === 1
                  ? us.frameSingularLabel
                  : us.framePluralLabel}
              </p>
            </div>

            <div className="grid grid-cols-1 items-start gap-6 sm:gap-8 md:grid-cols-12">
              {selectedMemory.photos.map((photo, idx) => {
                const slotNum = String(idx + 1).padStart(2, '0');
                const metaLine = formatMetaParts(
                  photo.stamp || `${us.photoPrefix} ${slotNum}`
                );

                return (
                  <figure key={photo.id} className={spans[idx]}>
                    <button
                      type="button"
                      onClick={() => openMemoryLightbox(idx, false)}
                      aria-label={`Open ${photo.caption || `photo ${slotNum}`}`}
                      className="group block w-full cursor-pointer rounded-[3px] border border-[#eedbe1] bg-white p-2.5 pb-4 text-left shadow-polaroid transition-all duration-300 hover:-translate-y-0.5 hover:shadow-polaroid-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c95376] sm:p-3 sm:pb-5"
                    >
                      <div className="relative overflow-hidden">
                        <JournalPhoto
                          src={photo.image}
                          alt={photo.alt || photo.caption || `${selectedMemory.title} frame ${slotNum}`}
                          aspectClass={getGalleryAspectClass(photo.size)}
                          emptyHint={us.emptyPhotoHint}
                          label={metaLine}
                          imgClassName={getCoverPositionClass(photo.position)}
                        />
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute right-2.5 bottom-2.5 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/88 text-[#8f304d] opacity-0 shadow-xs backdrop-blur-xs transition-opacity duration-300 group-hover:opacity-100"
                        >
                          <Maximize2 className="h-3.5 w-3.5" />
                        </span>
                      </div>

                      <figcaption className="mt-3.5 flex flex-col gap-1 px-0.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                        <span className="font-hand text-[25px] leading-snug text-[#5b2a3b]">
                          {photo.caption || us.emptyPhotoHint}
                        </span>
                        {metaLine && (
                          <span className="shrink-0 text-[12px] font-medium tracking-[0.16em] text-[#a06b7b] uppercase tabular-nums">
                            {metaLine}
                          </span>
                        )}
                      </figcaption>
                    </button>
                  </figure>
                );
              })}
            </div>
          </section>

          {/* Long Story Letter Sheet */}
          {(storyParagraphs.length > 0 || selectedMemory.closingNote.trim()) && (
            <section className="mx-auto max-w-3xl">
              <article className="paper-grain relative rounded-[4px] border border-[#edd9df] bg-[#fffdfa] px-6 py-10 shadow-keepsake sm:px-12 sm:py-14">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-4 left-4 h-5 w-5 border-t border-l border-[#dec1ca]"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-4 bottom-4 h-5 w-5 border-r border-b border-[#dec1ca]"
                />

                <p className="mb-5 text-center text-[12px] font-medium tracking-[0.24em] text-[#a66076] uppercase">
                  {us.storySectionLabel}
                </p>

                <div className="space-y-6">
                  {storyParagraphs.map((para, idx) => (
                    <p
                      key={idx}
                      className="whitespace-pre-line font-serif text-[21px] leading-[1.86] text-[#45232f] sm:text-[23px]"
                    >
                      {para}
                    </p>
                  ))}
                </div>

                {selectedMemory.closingNote.trim() && (
                  <>
                    <BotanicalDivider className="my-8" />
                    <p className="text-center font-hand text-[30px] leading-snug text-[#8f304d] sm:text-[34px]">
                      {selectedMemory.closingNote}
                    </p>
                  </>
                )}
              </article>
            </section>
          )}

          {/* Previous / Back / Next Memory Navigation */}
          <nav
            aria-label="Memory chapter navigation"
            className="grid grid-cols-1 items-center gap-4 border-t border-[#edd9df] pt-8 sm:grid-cols-3"
          >
            <button
              type="button"
              onClick={() => setMemoryId(prevMemory.id)}
              className="group flex min-h-[54px] cursor-pointer items-center gap-3 rounded-xl border border-[#eedbe1] bg-white/85 px-4 py-3 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[#d59fb0] hover:bg-white"
            >
              <ChevronLeft className="h-4 w-4 shrink-0 text-[#9c4c66] transition-transform duration-200 group-hover:-translate-x-0.5" />
              <div className="min-w-0">
                <p className="text-[12px] font-medium tracking-[0.16em] text-[#a06b7b] uppercase">
                  {us.previousMemoryLabel}
                </p>
                <p className="truncate font-serif text-[20px] font-medium text-[#3a1d27]">
                  {prevMemory.title}
                </p>
              </div>
            </button>

            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => setMemoryId(null)}
                className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#e3bfcb] bg-[#fff4f7] px-6 py-2.5 text-[15px] font-medium text-[#7b3149] transition-colors hover:bg-[#fce6ec] whitespace-nowrap"
              >
                {us.backToMemoriesLabel}
              </button>
            </div>

            {selectedMemoryIndex === memories.length - 1 ? (
              <button
                type="button"
                onClick={() => {
                  setMemoryId(null);
                  onNavigate('landing');
                }}
                className="group flex min-h-[54px] cursor-pointer items-center justify-end gap-3 rounded-xl border border-[#e3b5c4] bg-gradient-to-r from-[#fff8fa] to-[#fff0f4] px-4 py-3 text-right transition-all duration-200 hover:-translate-y-0.5 hover:border-[#d59fb0] hover:from-white hover:to-[#ffe8ef]"
              >
                <div className="min-w-0">
                  <p className="font-serif text-[20px] font-medium text-[#7b3149]">
                    Start Again ♡
                  </p>
                </div>
                <RotateCcw className="h-4 w-4 shrink-0 text-[#9c4c66] transition-transform duration-300 group-hover:-rotate-45" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setMemoryId(nextMemory.id)}
                className="group flex min-h-[54px] cursor-pointer items-center justify-end gap-3 rounded-xl border border-[#eedbe1] bg-white/85 px-4 py-3 text-right transition-all duration-200 hover:-translate-y-0.5 hover:border-[#d59fb0] hover:bg-white"
              >
                <div className="min-w-0">
                  <p className="text-[12px] font-medium tracking-[0.16em] text-[#a06b7b] uppercase">
                    {us.nextMemoryLabel}
                  </p>
                  <p className="truncate font-serif text-[20px] font-medium text-[#3a1d27]">
                    {nextMemory.title}
                  </p>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-[#9c4c66] transition-transform duration-200 group-hover:translate-x-0.5" />
              </button>
            )}
          </nav>
        </div>

        {/* Fullscreen Lightbox */}
        {activeLightboxItem && (
          <LightboxModal
            item={activeLightboxItem}
            index={lightboxIndex!}
            total={lightboxItems.length}
            counterOfLabel={us.counterOfLabel}
            emptyHint={us.emptyPhotoHint}
            onClose={() => setLightboxIndex(null)}
            onPrev={() =>
              setLightboxIndex(
                (prev) =>
                  prev === null
                    ? null
                    : (prev - 1 + lightboxItems.length) % lightboxItems.length
              )
            }
            onNext={() =>
              setLightboxIndex((prev) =>
                prev === null ? null : (prev + 1) % lightboxItems.length
              )
            }
          />
        )}
      </div>
    );
  }

  // Main "Our Little Story ♡" Journal View
  return (
    <div
      ref={containerRef}
      className="animate-screen-enter relative min-h-[calc(100svh-72px)] px-4 pt-10 pb-24 sm:px-6 md:px-10 md:pt-14"
    >
      <div className="mx-auto max-w-5xl space-y-16 md:space-y-24">
        {/* 1. Editorial Header */}
        <header className="mx-auto max-w-2xl space-y-5 text-center">
          <p className="text-[13px] font-medium tracking-[0.24em] text-[#a45c73] uppercase">
            {us.eyebrow}
          </p>

          <h1 className="font-serif text-[clamp(2.65rem,6.2vw,4.5rem)] leading-[1.06] font-medium tracking-[-0.015em] text-[#3a1d27] [text-wrap:balance]">
            {us.heading}
          </h1>

          <p className="mx-auto max-w-[50ch] font-hand text-[28px] leading-[1.32] text-[#7c3e52] sm:text-[32px]">
            {us.subtitle}
          </p>

          <BotanicalDivider className="pt-1" />

          {us.journalDate.trim() && (
            <p className="text-[13px] font-medium tracking-[0.2em] text-[#9b6475] uppercase tabular-nums">
              {us.journalDate}
            </p>
          )}

          {showPlaySongFallback && !isPreview && onPlaySong && (
            <div className="pt-2">
              <button
                type="button"
                data-audio-ignore-unlock
                onClick={onPlaySong}
                className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-2 rounded-full border border-[#e3b5c4] bg-white/90 px-5 py-2.5 text-[15px] font-medium text-[#8f304d] shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#fff4f7] whitespace-nowrap"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>{us.playSongButtonLabel}</span>
              </button>
            </div>
          )}
        </header>

        {/* 2. Personal Letter Sheet with Single Top Polaroid Photo */}
        <section aria-label="Our personal letter" className="mx-auto max-w-4xl">
          <article className="paper-grain relative rounded-[6px] border border-[#edd9df] bg-[#fffdfa] px-6 py-10 shadow-keepsake sm:px-12 sm:py-16 md:px-16">
            {/* Subtle corner linen framing */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-4 left-4 h-6 w-6 border-t border-l border-[#dec1ca]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-4 right-4 h-6 w-6 border-t border-r border-[#dec1ca]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-4 left-4 h-6 w-6 border-b border-l border-[#dec1ca]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-4 bottom-4 h-6 w-6 border-r border-b border-[#dec1ca]"
            />

            {/* Single Small Centered Polaroid Photo at the Very Top */}
            <div className="mx-auto flex w-full max-w-[230px] justify-center sm:max-w-[260px]">
              <button
                type="button"
                onClick={openLetterTopLightbox}
                aria-label={`View photograph: ${us.letterPhoto.caption || us.letterPhoto.alt || us.letterSalutation}`}
                className="group block w-full -rotate-1 cursor-pointer rounded-[3px] border border-[#eedbe1] bg-white p-2.5 pb-4 text-center shadow-polaroid transition-all duration-300 hover:rotate-0 hover:-translate-y-0.5 hover:shadow-polaroid-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c95376] sm:p-3 sm:pb-5"
              >
                <div className="relative overflow-hidden">
                  <JournalPhoto
                    src={us.letterPhoto.image}
                    alt={us.letterPhoto.alt}
                    aspectClass="aspect-[4/4.2]"
                    emptyHint={us.emptyPhotoHint}
                    imgClassName="object-[50%_58%]"
                    loading="eager"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-2 bottom-2 inline-flex h-7 w-7 items-center justify-center rounded-full bg-white/88 text-[#8f304d] opacity-0 shadow-xs backdrop-blur-xs transition-opacity duration-300 group-hover:opacity-100"
                  >
                    <Maximize2 className="h-3.5 w-3.5" />
                  </span>
                </div>
                {us.letterPhoto.caption.trim() && (
                  <p className="mt-2.5 text-center font-hand text-[21px] leading-snug text-[#6e3649] sm:text-[22px]">
                    {us.letterPhoto.caption}
                  </p>
                )}
              </button>
            </div>

            {/* Perfectly Centered Salutation Directly Below the Photo */}
            {us.letterSalutation.trim() && (
              <p className="mt-7 mb-9 text-center font-hand text-[36px] leading-tight text-[#8f304d] sm:mt-8 sm:mb-11 sm:text-[44px]">
                {us.letterSalutation}
              </p>
            )}

            {/* Text-Only Letter Content */}
            <div className="space-y-8 sm:space-y-10">
              {(us.letterBlocks ?? []).map((block) => renderLetterBlock(block))}
            </div>

            {/* Closing & Signature */}
            {(us.letterClosing.trim() || us.letterSignature.trim()) && (
              <div className="mt-12 flex flex-col items-end space-y-2 border-t border-[#f0dde3] pt-9 text-right sm:mt-14">
                {us.letterClosing.trim() && (
                  <p className="font-serif text-[22px] italic text-[#6d3e4d]">
                    {us.letterClosing}
                  </p>
                )}
                {us.letterSignature.trim() && (
                  <p className="font-hand text-[38px] leading-none text-[#8f304d] sm:text-[44px]">
                    {us.letterSignature}
                  </p>
                )}
              </div>
            )}
          </article>
        </section>

        {/* 3. Our Memories — Four Reusable Chapter Cards */}
        <section id="our-memories" className="space-y-10 md:space-y-12">
          <div className="mx-auto max-w-2xl space-y-3 text-center">
            <BotanicalDivider className="pb-2" />
            <p className="text-[13px] font-medium tracking-[0.24em] text-[#a45c73] uppercase">
              {us.memoriesSectionEyebrow}
            </p>
            <h2 className="font-serif text-[clamp(2.15rem,4.7vw,3.3rem)] leading-[1.12] font-medium text-[#3a1d27] [text-wrap:balance]">
              {us.memoriesSectionHeading}
            </h2>
            {us.memoriesSectionSubheading.trim() && (
              <p className="mx-auto max-w-[54ch] text-[16px] leading-[1.72] text-[#6d4653] sm:text-[17px]">
                {us.memoriesSectionSubheading}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:gap-10">
            {memories.map((memory) => {
              const cardMeta = formatMetaParts(
                `${us.memoryPrefix} ${memory.number}`,
                memory.date,
                memory.location
              );

              return (
                <article
                  key={memory.id}
                  className="group flex h-full flex-col overflow-hidden rounded-[6px] border border-[#edd9df] bg-[#fffdfa] shadow-keepsake transition-all duration-300 hover:-translate-y-1 hover:shadow-polaroid-hover"
                >
                  <button
                    type="button"
                    onClick={() => setMemoryId(memory.id)}
                    aria-label={`${us.openMemoryLabel}: ${memory.title}`}
                    className="block w-full cursor-pointer overflow-hidden p-3 pb-0 text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#c95376]"
                  >
                    <JournalPhoto
                      src={memory.coverImage}
                      alt={memory.coverAlt || memory.title}
                      aspectClass="aspect-[4/5]"
                      emptyHint={us.emptyPhotoHint}
                      label={`${us.memoryPrefix} ${memory.number}`}
                      imgClassName={getCoverPositionClass(memory.coverPosition)}
                    />
                  </button>

                  <div className="flex flex-1 flex-col px-6 pt-5 pb-6 sm:px-7 sm:pb-7">
                    <p className="text-[12px] font-medium tracking-[0.18em] text-[#a06276] uppercase tabular-nums">
                      {cardMeta}
                    </p>

                    <h3 className="mt-2 font-serif text-[30px] leading-[1.18] font-medium text-[#3a1d27] sm:text-[33px]">
                      {memory.title}
                    </h3>

                    <p className="mt-2.5 flex-1 text-[16px] leading-[1.7] text-[#6a414f]">
                      {memory.shortDescription}
                    </p>

                    <div className="mt-6 flex items-center justify-between gap-4 border-t border-[#f1dfe5] pt-4">
                      <span className="text-[13px] text-[#9b6a79] tabular-nums">
                        {memory.photos.length}{' '}
                        {memory.photos.length === 1
                          ? us.photoSlotSingularLabel
                          : us.photoSlotPluralLabel}
                      </span>

                      <button
                        type="button"
                        onClick={() => setMemoryId(memory.id)}
                        className="inline-flex min-h-[42px] shrink-0 cursor-pointer items-center gap-2 rounded-full bg-[#be466a] px-5 py-2 text-[15px] font-medium text-white shadow-xs transition-all duration-200 hover:bg-[#a63759] whitespace-nowrap"
                      >
                        <span>{us.openMemoryLabel}</span>
                        <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* 4. Warm Closing Footer */}
        <footer className="mx-auto max-w-2xl space-y-7 pt-4 text-center">
          <div className="flex items-center justify-center gap-3 text-[#d593a7]" aria-hidden="true">
            <span className="h-px w-14 bg-[#e8c6d1]" />
            <Heart className="h-4 w-4 fill-[#f3cad7]" />
            <span className="h-px w-14 bg-[#e8c6d1]" />
          </div>

          <p className="font-hand text-[30px] leading-[1.36] text-[#7c354c] sm:text-[35px]">
            {us.endingLine}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onTriggerBurst('hearts')}
              className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-2 rounded-full bg-[#be466a] px-6 py-2.5 text-[15px] font-medium text-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#a63759] whitespace-nowrap"
            >
              <Heart className="h-4 w-4 fill-current" />
              <span>{us.showerButtonLabel}</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('landing')}
              className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-2 rounded-full border border-[#e3bfcb] bg-white/85 px-6 py-2.5 text-[15px] font-medium text-[#7b3149] transition-all duration-200 hover:-translate-y-0.5 hover:bg-white whitespace-nowrap"
            >
              <RotateCcw className="h-4 w-4" />
              <span>{us.replayButtonLabel}</span>
            </button>
          </div>
        </footer>
      </div>

      {/* Fullscreen Lightbox for Letter Photos */}
      {activeLightboxItem && (
        <LightboxModal
          item={activeLightboxItem}
          index={lightboxIndex!}
          total={lightboxItems.length}
          counterOfLabel={us.counterOfLabel}
          emptyHint={us.emptyPhotoHint}
          onClose={() => setLightboxIndex(null)}
          onPrev={() =>
            setLightboxIndex((prev) =>
              prev === null
                ? null
                : (prev - 1 + lightboxItems.length) % lightboxItems.length
            )
          }
          onNext={() =>
            setLightboxIndex((prev) =>
              prev === null ? null : (prev + 1) % lightboxItems.length
            )
          }
        />
      )}
    </div>
  );
};

interface LightboxModalProps {
  item: LightboxItem;
  index: number;
  total: number;
  counterOfLabel: string;
  emptyHint: string;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}

const LightboxModal: React.FC<LightboxModalProps> = ({
  item,
  index,
  total,
  counterOfLabel,
  emptyHint,
  onClose,
  onPrev,
  onNext,
}) => {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const trimmed = item.image.trim();
  const showImage = Boolean(trimmed) && failedSrc !== trimmed;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={item.caption || 'Photograph viewer'}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#281119]/82 p-4 backdrop-blur-sm sm:p-6"
      onClick={onClose}
    >
      <div
        className="animate-card-reveal relative flex max-h-[92svh] w-full max-w-4xl flex-col overflow-hidden rounded-[6px] border border-[#f2dfe5] bg-[#fffdfa] shadow-envelope"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between gap-4 border-b border-[#f0dde3] px-5 py-3.5">
          <p className="text-[13px] font-medium tracking-[0.18em] text-[#9b5e72] uppercase tabular-nums">
            {formatMetaParts(
              `${String(index + 1).padStart(2, '0')} ${counterOfLabel} ${String(
                total
              ).padStart(2, '0')}`,
              item.stamp
            )}
          </p>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close photograph viewer"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#edd5dc] bg-white text-[#7b3149] transition-colors hover:bg-[#fff2f6]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Image Stage */}
        <div className="relative flex min-h-0 flex-1 items-center justify-center bg-[#faf1f4] p-4 sm:p-6">
          {showImage ? (
            <img
              src={trimmed}
              alt={item.alt}
              referrerPolicy="no-referrer"
              onError={() => setFailedSrc(trimmed)}
              className="max-h-[58svh] w-auto max-w-full rounded-[2px] object-contain shadow-polaroid"
            />
          ) : (
            <div className="paper-grain flex h-64 w-full max-w-md flex-col items-center justify-center rounded-[4px] border border-dashed border-[#dfb8c5] bg-[#fff9fb] px-6 text-center">
              <Camera className="mb-3 h-7 w-7 text-[#be7d91]" strokeWidth={1.4} />
              <p className="font-hand text-[26px] text-[#8f304d]">{emptyHint}</p>
              <p className="mt-2 max-w-[34ch] text-[13px] leading-relaxed text-[#7d5260]">
                Place your photograph in <code>public/photos/</code> and set its path
                under Edit Website → Us &amp; Memories.
              </p>
            </div>
          )}

          {total > 1 && (
            <>
              <button
                type="button"
                onClick={onPrev}
                aria-label="Previous photograph"
                className="absolute left-3 inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#ebd1d9] bg-white/92 text-[#7b3149] shadow-xs transition-transform hover:scale-105 hover:bg-white sm:left-4"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={onNext}
                aria-label="Next photograph"
                className="absolute right-3 inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#ebd1d9] bg-white/92 text-[#7b3149] shadow-xs transition-transform hover:scale-105 hover:bg-white sm:right-4"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}
        </div>

        {/* Caption & Optional Note */}
        {(item.caption.trim() || item.note?.trim()) && (
          <div className="soft-scroll max-h-40 overflow-y-auto border-t border-[#f0dde3] px-6 py-4 text-center sm:px-8">
            {item.caption.trim() && (
              <p className="font-hand text-[28px] leading-snug text-[#6e2f44]">
                {item.caption}
              </p>
            )}
            {item.note?.trim() && (
              <p className="mx-auto mt-1.5 max-w-[60ch] text-[15.5px] leading-[1.68] text-[#734a58]">
                {item.note}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
