import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  ExternalLink,
  Heart,
  RotateCcw,
  Send,
  Sparkles,
  Star,
} from 'lucide-react';
import { useBirthdayContent } from '../../context/ContentContext';
import { WishItem } from '../../data/birthdayContent';
import { ScreenId } from '../../types';

const WISHES_STORAGE_KEY = 'seema-birthday-wishes-progress-v2';

interface PersistedWishState {
  genieAwake: boolean;
  drafts: Record<string, string>;
  awaitingIds: string[];
  sentIds: string[];
}

interface ThreeWishesScreenProps {
  onNavigate: (screen: ScreenId) => void;
  onTriggerBurst: (variant: 'confetti' | 'hearts') => void;
  isPreview?: boolean;
}

const LOCAL_SPARKLES = [
  { id: 0, x: '-58px', y: '-68px', rot: '-28deg', delay: '0ms', heart: true },
  { id: 1, x: '-22px', y: '-82px', rot: '18deg', delay: '60ms', heart: false },
  { id: 2, x: '24px', y: '-86px', rot: '-16deg', delay: '90ms', heart: true },
  { id: 3, x: '62px', y: '-64px', rot: '32deg', delay: '40ms', heart: false },
  { id: 4, x: '-44px', y: '-34px', rot: '-14deg', delay: '120ms', heart: false },
  { id: 5, x: '46px', y: '-36px', rot: '22deg', delay: '110ms', heart: true },
];

const SMOKE_WISPS = [
  { id: 0, left: '34%', x: '-28px', size: 78, delay: '0ms', color: 'rgba(255,244,230,0.85)' },
  { id: 1, left: '44%', x: '-8px', size: 92, delay: '120ms', color: 'rgba(252,226,236,0.82)' },
  { id: 2, left: '52%', x: '16px', size: 84, delay: '220ms', color: 'rgba(255,238,208,0.78)' },
  { id: 3, left: '40%', x: '-18px', size: 68, delay: '320ms', color: 'rgba(255,252,248,0.85)' },
  { id: 4, left: '48%', x: '24px', size: 72, delay: '400ms', color: 'rgba(249,218,229,0.76)' },
];

const STAGE_STARS = [
  { left: '10%', top: '16%', size: 13, delay: '0s', duration: '3.4s', heart: false },
  { left: '88%', top: '14%', size: 14, delay: '-1.1s', duration: '4.1s', heart: false },
  { left: '16%', top: '58%', size: 12, delay: '-2.2s', duration: '3.8s', heart: true },
  { left: '82%', top: '54%', size: 12, delay: '-0.6s', duration: '3.5s', heart: true },
  { left: '50%', top: '6%', size: 13, delay: '-1.7s', duration: '4.4s', heart: false },
  { left: '28%', top: '28%', size: 10, delay: '-0.9s', duration: '3.9s', heart: false },
  { left: '72%', top: '26%', size: 10, delay: '-2.6s', duration: '4.2s', heart: false },
];

function buildWhatsAppUrl(
  rawNumber: string,
  wishNumberLabel: string,
  wishText: string,
  template: {
    heading: string;
    numberLabel: string;
    bodyLabel: string;
    footer: string;
  }
): string {
  const digits = rawNumber.replace(/\D/g, '');
  const message = [
    template.heading,
    '',
    `${template.numberLabel} ${wishNumberLabel}`,
    '',
    template.bodyLabel,
    wishText.trim(),
    '',
    template.footer,
  ].join('\n');

  const encoded = encodeURIComponent(message);
  return digits
    ? `https://wa.me/${digits}?text=${encoded}`
    : `https://wa.me/?text=${encoded}`;
}

function readWishState(): PersistedWishState {
  if (typeof window === 'undefined') {
    return { genieAwake: false, drafts: {}, awaitingIds: [], sentIds: [] };
  }
  try {
    const raw = window.localStorage.getItem(WISHES_STORAGE_KEY);
    if (!raw) {
      return { genieAwake: false, drafts: {}, awaitingIds: [], sentIds: [] };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedWishState>;
    const drafts: Record<string, string> = {};
    if (parsed.drafts && typeof parsed.drafts === 'object' && !Array.isArray(parsed.drafts)) {
      for (const [key, val] of Object.entries(parsed.drafts)) {
        if (typeof val === 'string') drafts[key] = val;
      }
    }
    const awaitingIds = Array.isArray(parsed.awaitingIds)
      ? Array.from(
          new Set(parsed.awaitingIds.filter((id): id is string => typeof id === 'string'))
        )
      : [];
    const sentIds = Array.isArray(parsed.sentIds)
      ? Array.from(
          new Set(parsed.sentIds.filter((id): id is string => typeof id === 'string'))
        )
      : [];
    return {
      genieAwake:
        Boolean(parsed.genieAwake) ||
        sentIds.length > 0 ||
        awaitingIds.length > 0 ||
        Object.values(drafts).some((t) => t.trim().length > 0),
      drafts,
      awaitingIds: awaitingIds.filter((id) => !sentIds.includes(id)),
      sentIds,
    };
  } catch {
    return { genieAwake: false, drafts: {}, awaitingIds: [], sentIds: [] };
  }
}

function writeWishState(state: PersistedWishState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(WISHES_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore privacy-mode or storage quota errors gracefully
  }
}

const WishIcon: React.FC<{ icon: WishItem['icon']; className?: string }> = ({
  icon,
  className = 'h-5 w-5',
}) => {
  switch (icon) {
    case 'heart':
      return <Heart className={className} strokeWidth={1.6} />;
    case 'star':
      return <Star className={className} strokeWidth={1.6} />;
    case 'sparkles':
    default:
      return <Sparkles className={className} strokeWidth={1.6} />;
  }
};

export const ThreeWishesScreen: React.FC<ThreeWishesScreenProps> = ({
  onNavigate,
  onTriggerBurst,
  isPreview = false,
}) => {
  const { content } = useBirthdayContent();
  const data = content.threeWishes;
  const wishes = data.wishes;

  const initialState = useMemo<PersistedWishState>(
    () =>
      isPreview
        ? { genieAwake: false, drafts: {}, awaitingIds: [], sentIds: [] }
        : readWishState(),
    [isPreview]
  );

  const [genieAwake, setGenieAwake] = useState<boolean>(initialState.genieAwake);
  const [hasJustWoken, setHasJustWoken] = useState<boolean>(false);
  const [drafts, setDrafts] = useState<Record<string, string>>(initialState.drafts);
  const [awaitingIds, setAwaitingIds] = useState<string[]>(initialState.awaitingIds);
  const [sentIds, setSentIds] = useState<string[]>(initialState.sentIds);
  const [validationErrorId, setValidationErrorId] = useState<string | null>(null);
  const [recentBurstWishId, setRecentBurstWishId] = useState<string | null>(null);
  const [wakeSequenceActive, setWakeSequenceActive] = useState<boolean>(false);
  const [lampFailed, setLampFailed] = useState<boolean>(false);
  const [genieFailed, setGenieFailed] = useState<boolean>(false);

  const textareaRefs = useRef<Record<string, HTMLTextAreaElement | null>>({});
  const celebrationRef = useRef<HTMLDivElement | null>(null);
  const wishesSectionRef = useRef<HTMLDivElement | null>(null);
  const prevAllSentRef = useRef<boolean>(
    wishes.length > 0 && wishes.every((w) => initialState.sentIds.includes(w.id))
  );

  const validSentIds = useMemo(
    () => sentIds.filter((id) => wishes.some((w) => w.id === id)),
    [sentIds, wishes]
  );

  const validAwaitingIds = useMemo(
    () =>
      awaitingIds.filter(
        (id) => !validSentIds.includes(id) && wishes.some((w) => w.id === id)
      ),
    [awaitingIds, validSentIds, wishes]
  );

  const sentCount = validSentIds.length;
  const totalCount = wishes.length;
  const allSent = totalCount > 0 && sentCount === totalCount;
  const progressPercent = totalCount > 0 ? Math.round((sentCount / totalCount) * 100) : 0;

  // Persist genie state, wish drafts, awaiting confirmation, and confirmed sent status
  useEffect(() => {
    if (isPreview) return;
    writeWishState({
      genieAwake,
      drafts,
      awaitingIds: validAwaitingIds,
      sentIds: validSentIds,
    });
  }, [genieAwake, drafts, validAwaitingIds, validSentIds, isPreview]);

  // Clear localized card sparkle burst after animation
  useEffect(() => {
    if (!recentBurstWishId) return;
    const timer = window.setTimeout(() => setRecentBurstWishId(null), 1350);
    return () => window.clearTimeout(timer);
  }, [recentBurstWishId]);

  // Trigger full-screen magical celebration when all 3 wishes are confirmed sent
  useEffect(() => {
    if (allSent && !prevAllSentRef.current) {
      onTriggerBurst('confetti');
      const heartTimer = window.setTimeout(() => {
        onTriggerBurst('hearts');
      }, 650);
      const scrollTimer = window.setTimeout(() => {
        celebrationRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        });
      }, 360);
      prevAllSentRef.current = true;
      return () => {
        window.clearTimeout(heartTimer);
        window.clearTimeout(scrollTimer);
      };
    }
    if (!allSent) {
      prevAllSentRef.current = false;
    }
  }, [allSent, onTriggerBurst]);

  const handleWakeGenie = () => {
    if (genieAwake) return;
    setWakeSequenceActive(true);
    setHasJustWoken(true);
    setGenieAwake(true);
    onTriggerBurst('hearts');

    window.setTimeout(() => {
      setWakeSequenceActive(false);
    }, 1850);

    window.setTimeout(() => {
      wishesSectionRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      });
    }, 980);
  };

  const handleDraftChange = (wishId: string, value: string) => {
    setDrafts((prev) => ({ ...prev, [wishId]: value }));
    if (validationErrorId === wishId && value.trim().length > 0) {
      setValidationErrorId(null);
    }
  };

  const handleEmptyAttempt = (wishId: string) => {
    setValidationErrorId(wishId);
    textareaRefs.current[wishId]?.focus();
  };

  const handleWhatsAppOpened = (wishId: string) => {
    if (validSentIds.includes(wishId)) return;
    setValidationErrorId(null);
    setAwaitingIds((prev) => (prev.includes(wishId) ? prev : [...prev, wishId]));
  };

  const handleConfirmSent = (wishId: string) => {
    if (validSentIds.includes(wishId)) return;
    setSentIds((prev) => (prev.includes(wishId) ? prev : [...prev, wishId]));
    setAwaitingIds((prev) => prev.filter((id) => id !== wishId));
    setValidationErrorId(null);
    setRecentBurstWishId(wishId);
    onTriggerBurst('hearts');
  };

  const handleReliveMagic = () => {
    setDrafts({});
    setAwaitingIds([]);
    setSentIds([]);
    setValidationErrorId(null);
    setRecentBurstWishId(null);
    setHasJustWoken(false);
    setWakeSequenceActive(false);
    setGenieAwake(false);
    prevAllSentRef.current = false;

    if (!isPreview) {
      writeWishState({
        genieAwake: false,
        drafts: {},
        awaitingIds: [],
        sentIds: [],
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const digitsConfigured = data.whatsappNumber.replace(/\D/g, '').length > 0;

  return (
    <section className="animate-screen-enter relative z-10 min-h-[calc(100svh-76px)] px-4 pt-10 pb-24 sm:px-6 md:px-10 md:pt-14">
      <div className="mx-auto max-w-5xl space-y-12 md:space-y-14">
        {/* 1. Editorial Header */}
        <header className="mx-auto max-w-2xl space-y-4 text-center">
          <div
            className="flex items-center justify-center gap-3 text-[#d6b17e]"
            aria-hidden="true"
          >
            <span className="h-px w-12 bg-gradient-to-r from-transparent to-[#e3be8a] sm:w-16" />
            <Sparkles className="h-4 w-4 text-[#d1a263]" strokeWidth={1.6} />
            <span className="h-px w-12 bg-gradient-to-l from-transparent to-[#e3be8a] sm:w-16" />
          </div>

          <p className="text-[13px] font-medium tracking-[0.24em] text-[#9e6174] uppercase">
            {data.eyebrow}
          </p>

          <h1 className="font-serif text-[clamp(2.5rem,6vw,4.3rem)] leading-[1.08] font-medium tracking-[-0.015em] text-[#3a1d27] [text-wrap:balance]">
            {data.heading}
          </h1>

          <p className="mx-auto max-w-[48ch] font-serif text-[22px] leading-snug italic text-[#734252] sm:text-[25px]">
            {data.subtitle}
          </p>
        </header>

        {/* 2. Interactive Magic Lamp & Emerging Genie Stage */}
        <div className="relative mx-auto flex max-w-2xl flex-col items-center">
          {/* Ambient golden-blush radiance behind lamp & genie */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute rounded-full transition-all duration-1000 ${
              allSent
                ? 'top-0 h-80 w-80 bg-[radial-gradient(circle,rgba(246,214,158,0.6)_0%,rgba(244,193,210,0.38)_44%,transparent_72%)] blur-2xl sm:h-[27rem] sm:w-[27rem]'
                : genieAwake || wakeSequenceActive
                ? 'top-6 h-72 w-72 bg-[radial-gradient(circle,rgba(244,210,152,0.48)_0%,rgba(245,198,214,0.3)_48%,transparent_74%)] blur-2xl sm:h-96 sm:w-96'
                : 'top-16 h-56 w-56 bg-[radial-gradient(circle,rgba(235,198,142,0.38)_0%,rgba(245,205,219,0.24)_50%,transparent_76%)] blur-2xl sm:h-64 sm:w-64'
            } animate-lamp-aura`}
          />

          {/* Subtle golden halo rays behind celebrating genie */}
          {allSent && (
            <svg
              aria-hidden="true"
              viewBox="0 0 260 260"
              className="animate-halo-spin pointer-events-none absolute top-4 h-64 w-64 text-[#dfbc80]/45 sm:h-80 sm:w-80"
              fill="none"
            >
              <circle
                cx="130"
                cy="130"
                r="102"
                stroke="currentColor"
                strokeWidth="1"
                strokeDasharray="6 10"
              />
              <circle
                cx="130"
                cy="130"
                r="82"
                stroke="#e7a0b6"
                strokeWidth="0.9"
                strokeDasharray="2 9"
              />
            </svg>
          )}

          {/* Subtle floating stage stars & tiny hearts */}
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            {STAGE_STARS.map((s, idx) =>
              s.heart ? (
                <svg
                  key={idx}
                  viewBox="0 0 24 24"
                  className="animate-twinkle absolute will-change-transform"
                  style={
                    {
                      left: s.left,
                      top: s.top,
                      width: `${s.size}px`,
                      height: `${s.size}px`,
                      fill: '#e795ae',
                      '--delay': s.delay,
                      '--duration': s.duration,
                    } as React.CSSProperties
                  }
                >
                  <path d="M12 20.6C12 20.6 3.5 15.1 3.5 8.8C3.5 5.9 5.7 3.7 8.4 3.7C10.1 3.7 11.4 4.6 12 6C12.6 4.6 13.9 3.7 15.6 3.7C18.3 3.7 20.5 5.9 20.5 8.8C20.5 15.1 12 20.6 12 20.6Z" />
                </svg>
              ) : (
                <svg
                  key={idx}
                  viewBox="0 0 24 24"
                  className="animate-twinkle absolute will-change-transform"
                  style={
                    {
                      left: s.left,
                      top: s.top,
                      width: `${s.size}px`,
                      height: `${s.size}px`,
                      fill: '#dfb374',
                      '--delay': s.delay,
                      '--duration': s.duration,
                    } as React.CSSProperties
                  }
                >
                  <path d="M12 1L14.2 9.8L23 12L14.2 14.2L12 23L9.8 14.2L1 12L9.8 9.8L12 1Z" />
                </svg>
              )
            )}
          </div>

          {/* Rising golden light beam & magical smoke wisps when lamp wakes */}
          {wakeSequenceActive && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-24 left-1/2 z-10 h-64 w-64 -translate-x-1/2"
            >
              <div
                className="animate-lamp-beam absolute bottom-6 left-1/2 h-56 w-28 rounded-full blur-xl"
                style={{
                  background:
                    'linear-gradient(to top, rgba(235,193,120,0.8) 0%, rgba(246,214,225,0.45) 55%, transparent 100%)',
                }}
              />
              {SMOKE_WISPS.map((w) => (
                <span
                  key={w.id}
                  className="animate-smoke-billow absolute bottom-10 rounded-full blur-lg will-change-transform"
                  style={
                    {
                      left: w.left,
                      width: `${w.size}px`,
                      height: `${w.size}px`,
                      background: w.color,
                      animationDelay: w.delay,
                      '--smoke-x': w.x,
                    } as React.CSSProperties
                  }
                />
              ))}
            </div>
          )}

          {/* Genie Emerging Area */}
          {genieAwake && (
            <div className="relative z-10 flex flex-col items-center">
              <div
                className={
                  allSent
                    ? 'animate-genie-celebrate'
                    : hasJustWoken
                    ? 'animate-genie-emerge'
                    : 'animate-genie-float'
                }
              >
                {!genieFailed ? (
                  <img
                    src={data.genieImage}
                    alt="Seema's gentle birthday genie emerging from the lamp"
                    referrerPolicy="no-referrer"
                    onError={() => setGenieFailed(true)}
                    className="h-56 w-auto select-none object-contain mix-blend-multiply sm:h-72 md:h-[312px]"
                  />
                ) : (
                  <div className="flex h-44 w-44 items-center justify-center rounded-full border border-[#e6c4cf] bg-gradient-to-br from-[#fff9fb] to-[#fce7ef]">
                    <Sparkles className="h-12 w-12 text-[#c95376]" strokeWidth={1.3} />
                  </div>
                )}
              </div>

              {/* Delicate glowing mist trail linking genie tail to the lamp spout */}
              <svg
                aria-hidden="true"
                viewBox="0 0 120 42"
                className="-mt-4 mb-1 h-8 w-32 text-[#d9b073]/65"
                fill="none"
              >
                <path
                  d="M60 2 C52 14, 34 18, 22 38"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeDasharray="3 4"
                />
                <path
                  d="M60 2 C66 15, 48 22, 32 39"
                  stroke="#e39db3"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          )}

          {/* Ornate Magic Lamp */}
          <button
            type="button"
            onClick={handleWakeGenie}
            disabled={genieAwake}
            aria-label={genieAwake ? 'Your genie is awake' : data.wakeButtonLabel}
            className={`group relative z-10 flex flex-col items-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c95376] ${
              genieAwake ? 'cursor-default' : 'cursor-pointer'
            }`}
          >
            <div
              className={`transition-transform duration-700 ${
                genieAwake
                  ? 'scale-90 sm:scale-95'
                  : 'animate-gentle-bob group-hover:scale-[1.04]'
              }`}
            >
              {!lampFailed ? (
                <img
                  src={data.lampImage}
                  alt="Ornate champagne-gold and blush magic lamp"
                  referrerPolicy="no-referrer"
                  onError={() => setLampFailed(true)}
                  className="h-44 w-auto select-none object-contain mix-blend-multiply sm:h-52 md:h-56"
                />
              ) : (
                <div className="flex h-36 w-52 items-center justify-center rounded-full border border-[#e3be8a] bg-[#fff8f0]">
                  <Sparkles className="h-10 w-10 text-[#c99552]" strokeWidth={1.4} />
                </div>
              )}
            </div>
          </button>

          {/* Wake Up Button OR Genie Welcome Message */}
          <div className="relative z-10 mt-4 flex flex-col items-center gap-2 text-center">
            {!genieAwake ? (
              <>
                <button
                  type="button"
                  onClick={handleWakeGenie}
                  className="inline-flex min-h-[48px] shrink-0 cursor-pointer items-center gap-2.5 rounded-full px-8 py-3.5 text-[15px] font-medium text-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_18px_36px_-14px_rgba(181,56,95,0.52)] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c95376] whitespace-nowrap"
                  style={{
                    background:
                      'linear-gradient(135deg, #d76386 0%, #be466a 65%, #c79a5e 140%)',
                    boxShadow: '0 14px 28px -12px rgba(181, 56, 95, 0.42)',
                  }}
                >
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  <span>{data.wakeButtonLabel}</span>
                </button>
                <p className="text-[13px] tracking-[0.14em] text-[#9b6c7b] uppercase">
                  {data.tapLampHint}
                </p>
              </>
            ) : (
              <p className="animate-card-reveal max-w-[44ch] font-hand text-[30px] leading-snug text-[#8f304d] sm:text-[34px]">
                {data.genieAwakeMessage}
              </p>
            )}
          </div>
        </div>

        {/* 3. Progress Tracker & Three Writable Wish Cards */}
        {genieAwake && (
          <div
            ref={wishesSectionRef}
            className="animate-card-reveal space-y-8 md:space-y-10"
          >
            {/* Progress Tracker */}
            <div className="paper-grain mx-auto max-w-2xl rounded-2xl border border-[#edd9df] bg-[#fffdfa]/92 px-6 py-5 shadow-keepsake sm:px-8">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-serif text-[26px] font-medium text-[#3a1d27]">
                  {data.progressHeading}
                </h2>
                <p
                  aria-live="polite"
                  className="text-[15px] font-medium text-[#9e4763] tabular-nums"
                >
                  {sentCount}/{totalCount} {data.progressUnitLabel}
                </p>
              </div>

              <div
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={totalCount}
                aria-valuenow={sentCount}
                aria-label={`${sentCount} of ${totalCount} ${data.progressUnitLabel}`}
                className="mt-3.5 h-2.5 w-full overflow-hidden rounded-full bg-[#f4dfe6]"
              >
                <div
                  className="h-full rounded-full transition-all duration-700 ease-out"
                  style={{
                    width: `${progressPercent}%`,
                    background:
                      'linear-gradient(90deg, #df89a5 0%, #c95376 58%, #d6b17e 100%)',
                  }}
                />
              </div>
            </div>

            {/* Subtle owner-setup note only if WhatsApp number isn't configured yet */}
            {!digitsConfigured && isPreview && (
              <p className="mx-auto max-w-2xl text-center text-xs text-[#8f5e6e]">
                Tip: Add your WhatsApp number (international format, no + or spaces)
                under <strong>Edit Website → Three Wishes</strong> so WhatsApp opens
                pre-addressed to you.
              </p>
            )}

            {/* Three Writable Wish Cards */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3 lg:gap-7">
              {wishes.map((wish, idx) => {
                const wishText = drafts[wish.id] ?? '';
                const hasText = wishText.trim().length > 0;
                const isSent = validSentIds.includes(wish.id);
                const isAwaiting = !isSent && validAwaitingIds.includes(wish.id);
                const isPopping = recentBurstWishId === wish.id;
                const hasError = validationErrorId === wish.id;
                const wishNumberLabel = String(idx + 1);
                const whatsappUrl = buildWhatsAppUrl(
                  data.whatsappNumber,
                  wishNumberLabel,
                  wishText,
                  {
                    heading: data.whatsappHeading,
                    numberLabel: data.whatsappWishNumberLabel,
                    bodyLabel: data.whatsappBodyLabel,
                    footer: data.whatsappFooter,
                  }
                );

                return (
                  <article
                    key={wish.id}
                    className={`paper-grain relative flex h-full flex-col overflow-hidden rounded-2xl border p-6 transition-all duration-500 sm:p-7 ${
                      isSent
                        ? 'border-[#dfc08f] bg-gradient-to-b from-[#fffdfa] via-[#fffaf4] to-[#fff2f6] shadow-[0_18px_40px_-20px_rgba(195,145,78,0.34)]'
                        : isAwaiting
                        ? 'border-[#e4c4a2] bg-gradient-to-b from-[#fffdfa] to-[#fff8f3] shadow-keepsake'
                        : 'border-[#edd9df] bg-[#fffdfa] shadow-keepsake hover:border-[#dfb6c4]'
                    }`}
                  >
                    {/* Localized sparkle & heart burst on confirming Wish Sent */}
                    {isPopping && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute top-14 left-1/2 z-20"
                      >
                        {LOCAL_SPARKLES.map((sp) =>
                          sp.heart ? (
                            <svg
                              key={sp.id}
                              viewBox="0 0 24 24"
                              className="animate-wish-pop absolute h-4 w-4 fill-[#d7698b]"
                              style={
                                {
                                  animationDelay: sp.delay,
                                  '--pop-x': sp.x,
                                  '--pop-y': sp.y,
                                  '--pop-rot': sp.rot,
                                } as React.CSSProperties
                              }
                            >
                              <path d="M12 20.6C12 20.6 3.5 15.1 3.5 8.8C3.5 5.9 5.7 3.7 8.4 3.7C10.1 3.7 11.4 4.6 12 6C12.6 4.6 13.9 3.7 15.6 3.7C18.3 3.7 20.5 5.9 20.5 8.8C20.5 15.1 12 20.6 12 20.6Z" />
                            </svg>
                          ) : (
                            <svg
                              key={sp.id}
                              viewBox="0 0 24 24"
                              className="animate-wish-pop absolute h-4 w-4 fill-[#d8ab69]"
                              style={
                                {
                                  animationDelay: sp.delay,
                                  '--pop-x': sp.x,
                                  '--pop-y': sp.y,
                                  '--pop-rot': sp.rot,
                                } as React.CSSProperties
                              }
                            >
                              <path d="M12 1L14.2 9.8L23 12L14.2 14.2L12 23L9.8 14.2L1 12L9.8 9.8L12 1Z" />
                            </svg>
                          )
                        )}
                      </div>
                    )}

                    {/* Delicate top champagne hairline when sent */}
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute inset-x-0 top-0 h-1 transition-opacity duration-500 ${
                        isSent ? 'opacity-100' : 'opacity-0'
                      }`}
                      style={{
                        background:
                          'linear-gradient(90deg, #e7c288 0%, #d87a98 50%, #e7c288 100%)',
                      }}
                    />

                    {/* Card Header: Number + Icon / Animated Golden Tick */}
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-[13px] font-medium tracking-[0.2em] text-[#a46377] uppercase tabular-nums">
                        {data.wishCardPrefix} {wishNumberLabel}
                      </span>

                      <span
                        className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border transition-all duration-500 ${
                          isSent
                            ? 'animate-golden-tick border-[#dfb874] bg-gradient-to-br from-[#fff8e8] to-[#f9e7c3] text-[#a87027] shadow-[0_6px_16px_-6px_rgba(198,146,66,0.45)]'
                            : 'border-[#f0d8df] bg-[#fff3f7] text-[#c95376]'
                        }`}
                      >
                        {isSent ? (
                          <Check className="h-5 w-5" strokeWidth={2.5} />
                        ) : (
                          <WishIcon icon={wish.icon} />
                        )}
                      </span>
                    </div>

                    {/* Editable Wish Heading */}
                    <h3 className="mt-4 font-serif text-[28px] leading-[1.2] font-medium text-[#3a1d27]">
                      {wish.title}
                    </h3>

                    {wish.description.trim() && !isSent && (
                      <p className="mt-1.5 text-[14.5px] leading-[1.65] text-[#825866]">
                        {wish.description}
                      </p>
                    )}

                    {/* Editable Text Area OR Saved Wish Text when Sent */}
                    <div className="mt-4 flex-1">
                      {isSent ? (
                        <div className="rounded-xl border border-[#ebdcc2] bg-white/80 px-4 py-3.5">
                          <p className="whitespace-pre-line font-serif text-[20px] leading-[1.66] text-[#45232f] italic">
                            {wishText.trim()}
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-1.5">
                          <label htmlFor={`wish-input-${wish.id}`} className="sr-only">
                            {wish.title}
                          </label>
                          <textarea
                            id={`wish-input-${wish.id}`}
                            ref={(el) => {
                              textareaRefs.current[wish.id] = el;
                            }}
                            rows={4}
                            value={wishText}
                            onChange={(e) => handleDraftChange(wish.id, e.target.value)}
                            placeholder={data.wishPlaceholder}
                            className={`w-full resize-none rounded-xl border bg-white/90 px-3.5 py-3 text-[16px] leading-[1.6] text-[#3a1d27] placeholder:text-[#b48996] transition-colors focus:outline-none focus:ring-2 ${
                              hasError
                                ? 'border-[#d46586] focus:border-[#c95376] focus:ring-[#c95376]/15'
                                : 'border-[#ebd4dc] focus:border-[#c95376] focus:ring-[#c95376]/15'
                            }`}
                          />
                          {hasError && (
                            <p
                              role="alert"
                              className="text-[13px] font-medium text-[#b83f63]"
                            >
                              {data.emptyWishHint}
                            </p>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Action Area: Send -> Awaiting Confirmation -> Wish Sent */}
                    <div className="mt-5 border-t border-[#f1dfe5] pt-4">
                      {isSent ? (
                        <div className="flex flex-col items-center gap-2 py-1 text-center">
                          <div className="animate-golden-tick inline-flex items-center gap-2 font-hand text-[28px] leading-none text-[#a36c2a]">
                            <Check className="h-4 w-4 text-[#b88032]" strokeWidth={2.5} />
                            <span>{data.grantedStatusLabel}</span>
                          </div>
                        </div>
                      ) : isAwaiting ? (
                        <div className="space-y-2.5">
                          <p className="text-center text-[13px] leading-relaxed text-[#7b5561]">
                            {data.awaitingConfirmHint}
                          </p>

                          <button
                            type="button"
                            onClick={() => handleConfirmSent(wish.id)}
                            className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-full px-5 py-2.5 text-[15px] font-medium text-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98] whitespace-nowrap"
                            style={{
                              background:
                                'linear-gradient(135deg, #c9944c 0%, #b57b34 100%)',
                            }}
                          >
                            <Check className="h-4 w-4" aria-hidden="true" />
                            <span>{data.confirmSentLabel}</span>
                          </button>

                          {hasText ? (
                            <a
                              href={whatsappUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-full border border-[#e7cbd5] bg-white/85 px-4 py-1.5 text-[13px] font-medium text-[#7b3149] transition-colors hover:bg-[#fff4f7] whitespace-nowrap"
                            >
                              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{data.reopenWhatsAppLabel}</span>
                            </a>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleEmptyAttempt(wish.id)}
                              className="inline-flex min-h-[38px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#e7cbd5] bg-white/85 px-4 py-1.5 text-[13px] font-medium text-[#7b3149] transition-colors hover:bg-[#fff4f7] whitespace-nowrap"
                            >
                              <Send className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{data.reopenWhatsAppLabel}</span>
                            </button>
                          )}
                        </div>
                      ) : hasText ? (
                        <a
                          href={whatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => handleWhatsAppOpened(wish.id)}
                          className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#be466a] px-5 py-2.5 text-[15px] font-medium text-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#a63759] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c95376] whitespace-nowrap"
                        >
                          <Send className="h-4 w-4" aria-hidden="true" />
                          <span>{data.sendButtonLabel}</span>
                        </a>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleEmptyAttempt(wish.id)}
                          className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#be466a] px-5 py-2.5 text-[15px] font-medium text-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#a63759] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c95376] whitespace-nowrap"
                        >
                          <Send className="h-4 w-4" aria-hidden="true" />
                          <span>{data.sendButtonLabel}</span>
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>

            {/* 4. Final Celebration Card (All 3 Wishes Confirmed Sent) */}
            {allSent && (
              <div
                ref={celebrationRef}
                role="status"
                aria-live="polite"
                className="animate-card-reveal paper-grain relative mx-auto max-w-3xl overflow-hidden rounded-3xl border border-[#e2c291] bg-gradient-to-br from-[#fffdf9] via-[#fff5f8] to-[#fdf3e7] px-6 py-10 text-center shadow-[0_24px_56px_-22px_rgba(182,126,64,0.34)] sm:px-12 sm:py-14"
              >
                <div
                  className="mb-4 flex items-center justify-center gap-3 text-[#d1a162]"
                  aria-hidden="true"
                >
                  <Sparkles className="h-5 w-5" strokeWidth={1.6} />
                  <Heart className="h-6 w-6 fill-[#ec99b3] text-[#c95376]" strokeWidth={1.5} />
                  <Sparkles className="h-5 w-5" strokeWidth={1.6} />
                </div>

                <h2 className="font-serif text-[clamp(2.15rem,5vw,3.3rem)] leading-[1.12] font-medium text-[#3a1d27] [text-wrap:balance]">
                  {data.celebrationHeading}
                </h2>

                <p className="mx-auto mt-4 max-w-[52ch] text-[16px] leading-[1.78] text-[#6a414f] sm:text-[17px]">
                  {data.celebrationMessage}
                </p>

                <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={handleReliveMagic}
                    className="inline-flex min-h-[46px] shrink-0 cursor-pointer items-center gap-2 rounded-full px-7 py-3 text-[15px] font-medium text-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_16px_32px_-12px_rgba(181,56,95,0.45)] active:scale-[0.98] whitespace-nowrap"
                    style={{
                      background:
                        'linear-gradient(135deg, #d76386 0%, #be466a 65%, #c79a5e 140%)',
                    }}
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    <span>{data.reliveButtonLabel}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 5. Gentle Continuation into Screen 8 ("Us ♡") */}
        <footer className="flex flex-col items-center justify-center gap-4 pt-4 text-center">
          <button
            type="button"
            onClick={() => onNavigate('us')}
            className="group inline-flex min-h-[44px] cursor-pointer items-center gap-2 font-serif text-[22px] italic text-[#9e3f5e] underline decoration-[#e5b3c4] underline-offset-6 transition-colors hover:text-[#c95376] hover:decoration-[#c95376] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c95376]"
          >
            <span>{data.continueToUsLabel}</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </button>
        </footer>
      </div>
    </section>
  );
};
