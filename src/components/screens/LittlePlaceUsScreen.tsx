import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Heart,
  Music,
  Pause,
  Play,
  RotateCcw,
  X,
} from 'lucide-react';
import { birthdayContent, UsPhotoSlot } from '../../data/birthdayContent';
import { ScreenId } from '../../types';

const US_SONG_SRC = '/audio/lost-in-love.mp3';

interface LittlePlaceUsScreenProps {
  onNavigate: (screen: ScreenId) => void;
  onTriggerBurst: (variant: 'confetti' | 'hearts') => void;
}

/** Delicate pressed botanical sprig SVG used as quiet scrapbook ornament */
const BotanicalSprig: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 120 70"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <path
      d="M8 62C30 48 58 34 108 14"
      stroke="#c795a5"
      strokeWidth="1.2"
      strokeLinecap="round"
    />
    <path
      d="M36 47C30 38 30 28 38 22C44 30 44 40 36 47Z"
      fill="#f5d5e0"
      fillOpacity="0.65"
      stroke="#c795a5"
      strokeWidth="0.9"
    />
    <path
      d="M52 38C60 44 68 44 76 38C68 32 60 32 52 38Z"
      fill="#fae7ee"
      fillOpacity="0.8"
      stroke="#c795a5"
      strokeWidth="0.9"
    />
    <path
      d="M72 28C68 18 72 10 80 6C84 15 80 23 72 28Z"
      fill="#f2c8d7"
      fillOpacity="0.7"
      stroke="#c795a5"
      strokeWidth="0.9"
    />
    <circle cx="106" cy="14" r="5" fill="#f7d3df" stroke="#c795a5" strokeWidth="0.9" />
    <circle cx="106" cy="14" r="1.8" fill="#d987a2" />
    <circle cx="91" cy="21" r="2.2" fill="#e8c39b" fillOpacity="0.8" />
    <circle cx="24" cy="53" r="1.8" fill="#e5b3c4" />
  </svg>
);

/** Reusable scrapbook photo media (renders real photo if assigned, else warm paper mount) */
const ScrapbookMedia: React.FC<{
  slot: UsPhotoSlot;
  aspectClass: string;
  compact?: boolean;
  photoPrefix: string;
  emptySlotHint: string;
}> = ({ slot, aspectClass, compact = false, photoPrefix, emptySlotHint }) => {
  const [hasError, setHasError] = useState(false);
  const trimmedSrc = slot.image.trim();
  const showImage = Boolean(trimmedSrc) && !hasError;

  useEffect(() => {
    setHasError(false);
  }, [trimmedSrc]);

  if (showImage) {
    return (
      <div className={`relative w-full overflow-hidden bg-[#f7eae8] ${aspectClass}`}>
        <img
          src={trimmedSrc}
          alt={slot.alt}
          referrerPolicy="no-referrer"
          onError={() => setHasError(true)}
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  // Refined empty scrapbook photo-mount waiting for an outing photograph
  return (
    <div
      className={`paper-grain relative flex w-full flex-col items-center justify-center overflow-hidden border border-dashed border-[#dfc0c8] bg-gradient-to-br from-[#fffaf8] via-[#fcf2f0] to-[#f8e6ea] p-4 text-center ${aspectClass}`}
    >
      {/* Subtle corner photo-mount ticks */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-2.5 left-2.5 h-3.5 w-3.5 border-t border-l border-[#d7adb9]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-2.5 right-2.5 h-3.5 w-3.5 border-t border-r border-[#d7adb9]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-2.5 left-2.5 h-3.5 w-3.5 border-b border-l border-[#d7adb9]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-2.5 bottom-2.5 h-3.5 w-3.5 border-r border-b border-[#d7adb9]"
      />

      <Camera
        className={`${compact ? 'mb-1.5 h-4 w-4' : 'mb-2.5 h-6 w-6'} text-[#c28397]`}
        strokeWidth={1.35}
        aria-hidden="true"
      />
      <p
        className={`font-serif ${
          compact ? 'text-base' : 'text-xl sm:text-2xl'
        } font-medium italic text-[#6d4551]`}
      >
        {photoPrefix} {slot.number}
      </p>
      {!compact && (
        <p className="mt-1 text-[11px] tracking-[0.14em] text-[#9b717d] uppercase">
          {emptySlotHint}
        </p>
      )}
    </div>
  );
};

export const LittlePlaceUsScreen: React.FC<LittlePlaceUsScreenProps> = ({
  onNavigate,
  onTriggerBurst,
}) => {
  const { littlePlaceUs } = birthdayContent;
  const photos = littlePlaceUs.photos;
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  // Single managed audio instance strictly scoped to Screen 7
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [audioError, setAudioError] = useState(false);

  const selectedPhoto =
    selectedIndex !== null ? photos[selectedIndex] : null;

  // Attempt autoplay once when Screen 7 mounts; pause and clean up when leaving Screen 7.
  // Empty dependency array ensures internal interactions never restart playback.
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    let isActive = true;

    const handlePlay = () => {
      if (!isActive) return;
      setIsPlaying(true);
      setAutoplayBlocked(false);
      setAudioError(false);
    };

    const handlePause = () => {
      if (!isActive) return;
      setIsPlaying(false);
    };

    const handleError = () => {
      if (!isActive) return;
      setIsPlaying(false);
      setAudioError(true);
    };

    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('error', handleError);

    audio.volume = 0.65;
    audio.currentTime = 0;

    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          if (!isActive) {
            audio.pause();
            return;
          }
          setIsPlaying(true);
          setAutoplayBlocked(false);
        })
        .catch(() => {
          if (!isActive) return;
          setIsPlaying(false);
          setAutoplayBlocked(true);
        });
    }

    return () => {
      isActive = false;
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('error', handleError);
      audio.pause();
    };
  }, []);

  const togglePlayback = () => {
    const audio = audioRef.current;
    if (!audio || audioError) return;

    if (audio.paused) {
      const promise = audio.play();
      if (promise !== undefined) {
        promise
          .then(() => {
            setIsPlaying(true);
            setAutoplayBlocked(false);
          })
          .catch(() => {
            setIsPlaying(false);
            setAutoplayBlocked(true);
          });
      }
    } else {
      audio.pause();
    }
  };

  // Group consecutive filmstrip items into one cohesive 35mm strip block
  const renderBlocks = useMemo(() => {
    const blocks: Array<
      | { type: 'single'; slot: UsPhotoSlot; index: number }
      | { type: 'filmstrip'; items: Array<{ slot: UsPhotoSlot; index: number }> }
    > = [];

    photos.forEach((slot, index) => {
      if (slot.frame === 'filmstrip') {
        const prev = blocks[blocks.length - 1];
        if (prev && prev.type === 'filmstrip') {
          prev.items.push({ slot, index });
        } else {
          blocks.push({ type: 'filmstrip', items: [{ slot, index }] });
        }
      } else {
        blocks.push({ type: 'single', slot, index });
      }
    });

    return blocks;
  }, [photos]);

  useEffect(() => {
    if (selectedIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedIndex(null);
      if (e.key === 'ArrowRight') {
        setSelectedIndex((prev) =>
          prev === null ? null : (prev + 1) % photos.length
        );
      }
      if (e.key === 'ArrowLeft') {
        setSelectedIndex((prev) =>
          prev === null ? null : (prev - 1 + photos.length) % photos.length
        );
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [selectedIndex, photos.length]);

  const goPrev = () => {
    setSelectedIndex((prev) =>
      prev === null ? null : (prev - 1 + photos.length) % photos.length
    );
  };

  const goNext = () => {
    setSelectedIndex((prev) =>
      prev === null ? null : (prev + 1) % photos.length
    );
  };

  const renderSingleFrame = (
    slot: UsPhotoSlot,
    index: number,
    desktopSpanClass: string
  ) => {
    if (slot.frame === 'feature') {
      return (
        <div
          key={slot.id}
          className={`md:col-span-2 ${desktopSpanClass}`}
        >
          <button
            type="button"
            onClick={() => setSelectedIndex(index)}
            style={{ '--tilt': `${slot.tilt}deg` } as React.CSSProperties}
            className="group paper-grain shadow-keepsake relative flex w-full cursor-pointer flex-col rounded-[14px] border border-[#ecd7dc] bg-[#fffdfc] p-4 pb-6 text-left transition-all duration-300 hover:shadow-[0_28px_60px_-24px_rgba(130,54,78,0.28)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c95376] sm:p-5 sm:pb-7 lg:[transform:rotate(var(--tilt))] lg:hover:[transform:rotate(0deg)_translateY(-4px)]"
          >
            {/* Vintage triangular corner photo mounts */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-2 left-2 z-10 h-5 w-5 border-t-2 border-l-2 border-[#d8b79e]/70"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-2 right-2 z-10 h-5 w-5 border-t-2 border-r-2 border-[#d8b79e]/70"
            />
            <ScrapbookMedia
              slot={slot}
              aspectClass="aspect-[4/3] rounded-[6px]"
              photoPrefix={littlePlaceUs.photoPrefix}
              emptySlotHint={littlePlaceUs.emptySlotHint}
            />
            <div className="mt-4 flex flex-col justify-between gap-1.5 px-1 sm:flex-row sm:items-baseline">
              <p
                className="text-[26px] leading-tight text-[#3a1d27] sm:text-[29px]"
                style={{ fontFamily: 'var(--font-hand)' }}
              >
                {slot.caption}
              </p>
              {slot.stamp && (
                <span className="text-[11px] font-medium tracking-[0.14em] text-[#9b717d] uppercase whitespace-nowrap shrink-0 tabular-nums">
                  {slot.stamp}
                </span>
              )}
            </div>
          </button>
        </div>
      );
    }

    if (slot.frame === 'portrait') {
      return (
        <div
          key={slot.id}
          className={`md:col-span-1 ${desktopSpanClass}`}
        >
          <button
            type="button"
            onClick={() => setSelectedIndex(index)}
            style={{ '--tilt': `${slot.tilt}deg` } as React.CSSProperties}
            className="group paper-grain shadow-keepsake relative flex w-full cursor-pointer flex-col rounded-[16px] border border-[#ebd7d1] bg-[#fffbfa] p-4 pb-6 text-left transition-all duration-300 hover:shadow-[0_26px_54px_-22px_rgba(130,54,78,0.26)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c95376] sm:p-5 sm:pb-7 lg:[transform:rotate(var(--tilt))] lg:hover:[transform:rotate(0deg)_translateY(-4px)]"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-2.5 right-8 h-5 w-16 rotate-[2deg] rounded-[2px] border border-white/60 bg-[#efd9d1]/75 backdrop-blur-[1px]"
            />
            <ScrapbookMedia
              slot={slot}
              aspectClass="aspect-[4/5] rounded-[8px]"
              photoPrefix={littlePlaceUs.photoPrefix}
              emptySlotHint={littlePlaceUs.emptySlotHint}
            />
            <div className="mt-4 px-1">
              {slot.stamp && (
                <p className="text-[11px] font-medium tracking-[0.14em] text-[#9b717d] uppercase tabular-nums">
                  {slot.stamp}
                </p>
              )}
              <p
                className="mt-1 text-[25px] leading-snug text-[#3a1d27]"
                style={{ fontFamily: 'var(--font-hand)' }}
              >
                {slot.caption}
              </p>
            </div>
          </button>
        </div>
      );
    }

    // Default: classic ivory Polaroid with translucent blush washi tape
    return (
      <div
        key={slot.id}
        className={`md:col-span-1 ${desktopSpanClass}`}
      >
        <button
          type="button"
          onClick={() => setSelectedIndex(index)}
          style={{ '--tilt': `${slot.tilt}deg` } as React.CSSProperties}
          className="group paper-grain shadow-polaroid hover:shadow-polaroid-hover relative flex w-full cursor-pointer flex-col rounded-[6px] border border-[#f0dce3] bg-white p-3.5 pb-6 text-left transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c95376] sm:p-4 sm:pb-7 lg:[transform:rotate(var(--tilt))] lg:hover:[transform:rotate(0deg)_translateY(-5px)]"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-3 left-1/2 h-6 w-20 -translate-x-1/2 rotate-[-1.5deg] rounded-[2px] border border-white/50 bg-[#f7d9e3]/75 backdrop-blur-[2px]"
          />
          <ScrapbookMedia
            slot={slot}
            aspectClass="aspect-[4/4] rounded-[3px]"
            photoPrefix={littlePlaceUs.photoPrefix}
            emptySlotHint={littlePlaceUs.emptySlotHint}
          />
          <div className="mt-4 px-1 text-center">
            <p
              className="text-[25px] leading-snug text-[#3a1d27]"
              style={{ fontFamily: 'var(--font-hand)' }}
            >
              {slot.caption}
            </p>
            {slot.stamp && (
              <p className="mt-1 text-[11px] font-medium tracking-[0.16em] text-[#9b717d] uppercase tabular-nums">
                {slot.stamp}
              </p>
            )}
          </div>
        </button>
      </div>
    );
  };

  // Pre-compute desktop column spans so pairs fill 12 columns seamlessly
  const getDesktopSpans = () => {
    const spans = new Map<string, string>();
    let i = 0;
    while (i < renderBlocks.length) {
      const curr = renderBlocks[i];
      if (curr.type === 'filmstrip') {
        i += 1;
        continue;
      }
      const next = renderBlocks[i + 1];
      if (!next || next.type === 'filmstrip') {
        spans.set(
          curr.slot.id,
          curr.slot.frame === 'feature'
            ? 'lg:col-start-2 lg:col-span-10'
            : 'lg:col-start-4 lg:col-span-6'
        );
        i += 1;
      } else {
        if (curr.slot.frame === 'feature' && next.slot.frame !== 'feature') {
          spans.set(curr.slot.id, 'lg:col-span-7');
          spans.set(next.slot.id, 'lg:col-span-5');
        } else if (curr.slot.frame !== 'feature' && next.slot.frame === 'feature') {
          spans.set(curr.slot.id, 'lg:col-span-5');
          spans.set(next.slot.id, 'lg:col-span-7');
        } else {
          spans.set(curr.slot.id, 'lg:col-span-6');
          spans.set(next.slot.id, 'lg:col-span-6');
        }
        i += 2;
      }
    }
    return spans;
  };

  const desktopSpans = getDesktopSpans();

  return (
    <section
      className="animate-screen-enter relative z-10 px-5 py-12 sm:px-8 sm:py-16"
      style={{
        background:
          'linear-gradient(180deg, rgba(255,250,247,0.45) 0%, rgba(252,240,243,0.52) 55%, rgba(255,252,250,0.6) 100%)',
      }}
    >
      <div className="mx-auto max-w-5xl">
        {/* Editorial Scrapbook Header */}
        <header className="relative mx-auto mb-14 max-w-2xl text-center sm:mb-20">
          <div className="mb-5 flex items-center justify-center gap-4">
            <BotanicalSprig className="hidden h-9 w-16 opacity-80 sm:block" />
            <p className="text-xs font-medium tracking-[0.24em] text-[#9b6073] uppercase">
              {littlePlaceUs.eyebrow}
            </p>
            <BotanicalSprig className="hidden h-9 w-16 -scale-x-100 opacity-80 sm:block" />
          </div>

          <h1
            className="mb-4 font-serif text-[clamp(2.55rem,6vw,4.35rem)] font-medium leading-[1.08] tracking-[-0.02em] text-[#3a1d27]"
            style={{ textWrap: 'balance' }}
          >
            {littlePlaceUs.heading}
          </h1>

          <p
            className="mb-7 text-[26px] leading-snug text-[#c95376] sm:text-[30px]"
            style={{ fontFamily: 'var(--font-hand)' }}
          >
            {littlePlaceUs.subtitle}
          </p>

          {/* Soft Ivory Journal Paragraph Card */}
          <div className="paper-grain shadow-keepsake mx-auto max-w-xl rounded-[20px] border border-[#edd9df] bg-[#fffdfa]/90 px-6 py-6 sm:px-9 sm:py-7">
            <p className="mb-2 text-[11px] font-medium tracking-[0.18em] text-[#9b717d] uppercase">
              {littlePlaceUs.journalDate}
            </p>
            <p className="font-serif text-[19px] leading-[1.7] italic text-[#4d2a36] sm:text-[21px]">
              {littlePlaceUs.paragraph}
            </p>
          </div>

          {/* Shown smoothly if browser blocks autoplay on arrival */}
          {autoplayBlocked && !isPlaying && !audioError && (
            <div className="animate-card-reveal mt-6 flex justify-center">
              <button
                type="button"
                onClick={togglePlayback}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#e6bcc9] bg-white/95 px-6 py-3 text-sm font-medium text-[#8f304d] shadow-keepsake transition-all duration-200 hover:-translate-y-0.5 hover:border-[#c95376] hover:bg-[#fff5f8] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c95376] whitespace-nowrap shrink-0"
              >
                <Music className="h-4 w-4 text-[#c95376]" aria-hidden="true" />
                <span>{littlePlaceUs.playSongButtonLabel}</span>
              </button>
            </div>
          )}
        </header>

        {/* Single audio element scoped strictly to Screen 7 */}
        <audio
          ref={audioRef}
          src={US_SONG_SRC}
          loop
          preload="auto"
          className="hidden"
        />

        {/* Small floating play/pause control */}
        {!audioError && (
          <div className="fixed right-4 bottom-4 z-40 sm:right-6 sm:bottom-6">
            <button
              type="button"
              onClick={togglePlayback}
              aria-label={isPlaying ? 'Pause song' : 'Play song'}
              aria-pressed={isPlaying}
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-[#e5c2ce] bg-[#fffafd]/92 px-4 text-xs font-medium text-[#4d2a36] shadow-[0_10px_28px_-10px_rgba(124,48,74,0.28)] backdrop-blur-md transition-all duration-200 hover:border-[#c95376] hover:text-[#c95376] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c95376] whitespace-nowrap shrink-0"
            >
              {isPlaying ? (
                <>
                  <Pause className="h-3.5 w-3.5 fill-current text-[#c95376]" aria-hidden="true" />
                  <span>{littlePlaceUs.audioPauseLabel}</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 fill-current text-[#c95376]" aria-hidden="true" />
                  <span>{littlePlaceUs.audioPlayLabel}</span>
                </>
              )}
            </button>
          </div>
        )}

        {/* Asymmetric Scrapbook & Photo-Journal Collage */}
        <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-2 lg:grid-cols-12 lg:gap-x-10 lg:gap-y-14">
          {renderBlocks.map((block, bIdx) => {
            if (block.type === 'filmstrip') {
              return (
                <div
                  key={`filmstrip-${bIdx}`}
                  className="md:col-span-2 lg:col-span-12"
                >
                  <div className="relative mx-auto w-full rounded-[10px] border border-[#4f343c]/25 bg-[#362228] px-4 py-5 shadow-[0_24px_55px_-22px_rgba(58,29,39,0.38)] sm:px-6 sm:py-6">
                    {/* Top Sprocket Perforations */}
                    <div
                      aria-hidden="true"
                      className="mb-4 flex items-center justify-between gap-2 overflow-hidden"
                    >
                      {Array.from({ length: 14 }).map((_, i) => (
                        <span
                          key={`sp-top-${i}`}
                          className="h-3 w-4 shrink-0 rounded-[2px] bg-[#fff6f8]/82 sm:h-3.5 sm:w-5"
                        />
                      ))}
                    </div>

                    {/* Film Label */}
                    <div className="mb-3 flex items-center justify-between px-1 text-[10px] font-medium tracking-[0.22em] text-[#e7c6b3]/85 uppercase">
                      <span>{littlePlaceUs.filmStripLabel}</span>
                      <span>{littlePlaceUs.filmStripTag}</span>
                    </div>

                    {/* Film Frames Grid */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-5">
                      {block.items.map(({ slot, index }) => (
                        <button
                          key={slot.id}
                          type="button"
                          onClick={() => setSelectedIndex(index)}
                          className="group flex cursor-pointer flex-col rounded-[4px] bg-[#fff9f7]/95 p-2 text-left transition-transform duration-200 hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f2b6c9]"
                        >
                          <ScrapbookMedia
                            slot={slot}
                            aspectClass="aspect-[4/3] rounded-[2px]"
                            compact
                            photoPrefix={littlePlaceUs.photoPrefix}
                            emptySlotHint={littlePlaceUs.emptySlotHint}
                          />
                          <div className="mt-2 flex items-baseline justify-between gap-2 px-1">
                            <p
                              className="truncate text-[19px] leading-tight text-[#3a1d27]"
                              style={{ fontFamily: 'var(--font-hand)' }}
                            >
                              {slot.caption}
                            </p>
                            {slot.stamp && (
                              <span className="text-[10px] font-medium tracking-[0.12em] text-[#9b717d] shrink-0 tabular-nums">
                                {slot.stamp}
                              </span>
                            )}
                          </div>
                        </button>
                      ))}
                    </div>

                    {/* Bottom Sprocket Perforations */}
                    <div
                      aria-hidden="true"
                      className="mt-4 flex items-center justify-between gap-2 overflow-hidden"
                    >
                      {Array.from({ length: 14 }).map((_, i) => (
                        <span
                          key={`sp-bot-${i}`}
                          className="h-3 w-4 shrink-0 rounded-[2px] bg-[#fff6f8]/82 sm:h-3.5 sm:w-5"
                        />
                      ))}
                    </div>
                  </div>
                </div>
              );
            }

            return renderSingleFrame(
              block.slot,
              block.index,
              desktopSpans.get(block.slot.id) ?? 'lg:col-span-6'
            );
          })}
        </div>

        {/* Closing Handwritten Ending */}
        <footer className="mt-20 flex flex-col items-center text-center sm:mt-24">
          <div className="mb-6 flex items-center gap-4" aria-hidden="true">
            <span className="h-px w-12 bg-gradient-to-r from-transparent to-[#dcaec0] sm:w-20" />
            <Heart className="h-5 w-5 fill-[#e78ea9] text-[#c95376]" strokeWidth={1.5} />
            <span className="h-px w-12 bg-gradient-to-l from-transparent to-[#dcaec0] sm:w-20" />
          </div>

          <p
            className="mb-9 max-w-xl text-[32px] leading-snug text-[#3a1d27] sm:text-[38px]"
            style={{ fontFamily: 'var(--font-hand)' }}
          >
            {littlePlaceUs.endingLine}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3.5">
            <button
              type="button"
              onClick={() => onTriggerBurst('hearts')}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full px-7 py-3.5 text-sm font-medium text-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_18px_36px_-14px_rgba(181,56,95,0.55)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c95376] whitespace-nowrap shrink-0"
              style={{
                background: 'linear-gradient(135deg, #d76386 0%, #be466a 100%)',
                boxShadow: '0 14px 28px -12px rgba(181, 56, 95, 0.44)',
              }}
            >
              <Heart className="h-4 w-4 fill-white/90" aria-hidden="true" />
              {littlePlaceUs.showerButtonLabel}
            </button>

            <button
              type="button"
              onClick={() => onNavigate('landing')}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#e3bcc9] bg-white/90 px-6 py-3.5 text-sm font-medium text-[#3a1d27] transition-colors hover:border-[#c95376] hover:text-[#c95376] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c95376] whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              {littlePlaceUs.replayButtonLabel}
            </button>
          </div>
        </footer>
      </div>

      {/* Lightbox Modal (supports populated photos & helpful note for empty slots) */}
      {selectedPhoto && selectedIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedPhoto.caption}
          onClick={() => setSelectedIndex(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2f151f]/55 p-4 backdrop-blur-sm sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-card-reveal paper-grain relative grid w-full max-w-4xl grid-cols-1 overflow-hidden rounded-[24px] border border-[#f0d8e0] bg-[#fffefe] shadow-[0_32px_80px_-20px_rgba(58,29,39,0.45)] md:grid-cols-12"
          >
            <button
              type="button"
              onClick={() => setSelectedIndex(null)}
              aria-label="Close photo view"
              className="absolute top-4 right-4 z-20 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#edd5dd] bg-white/92 text-[#3a1d27] transition-colors hover:border-[#c95376] hover:text-[#c95376]"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="bg-[#f9ecf0] md:col-span-7">
              <ScrapbookMedia
                slot={selectedPhoto}
                aspectClass="aspect-square md:h-full md:max-h-[540px]"
                photoPrefix={littlePlaceUs.photoPrefix}
                emptySlotHint={littlePlaceUs.emptySlotHint}
              />
            </div>

            <div className="flex flex-col justify-between p-6 sm:p-9 md:col-span-5">
              <div className="pr-8 md:pt-6">
                <p className="text-xs font-medium tracking-[0.16em] text-[#8a606e] uppercase tabular-nums">
                  {selectedPhoto.stamp || `${littlePlaceUs.photoPrefix} ${selectedPhoto.number}`}
                </p>
                <h2
                  className="mt-3 text-[32px] leading-tight text-[#3a1d27]"
                  style={{ fontFamily: 'var(--font-hand)' }}
                >
                  {selectedPhoto.caption}
                </h2>
                <span className="mt-4 block h-px w-12 bg-[#e8c3d0]" />
                <p className="mt-4 text-[15px] leading-relaxed text-[#6b4250]">
                  {selectedPhoto.note}
                </p>
                {!selectedPhoto.image.trim() && (
                  <p className="mt-4 rounded-[12px] border border-[#f0d8e0] bg-[#fff7f9] px-4 py-3 text-xs leading-relaxed text-[#7d5260]">
                    To display a photo here, place it inside{' '}
                    <span className="font-medium text-[#3a1d27]">
                      public/photos/
                    </span>{' '}
                    and set <span className="font-medium text-[#3a1d27]">image</span>{' '}
                    for <span className="font-medium text-[#3a1d27]">{selectedPhoto.id}</span>{' '}
                    inside <span className="font-medium text-[#3a1d27]">src/data/birthdayContent.ts</span>.
                  </p>
                )}
              </div>

              <div className="mt-8 flex items-center justify-between border-t border-[#f0dde4] pt-5">
                <span className="text-xs text-[#8a606e] tabular-nums">
                  {selectedIndex + 1} {littlePlaceUs.counterOfLabel} {photos.length}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Previous photo"
                    className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#e6c4cf] bg-white text-[#3a1d27] transition-colors hover:border-[#c95376] hover:text-[#c95376]"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Next photo"
                    className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#e6c4cf] bg-white text-[#3a1d27] transition-colors hover:border-[#c95376] hover:text-[#c95376]"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
