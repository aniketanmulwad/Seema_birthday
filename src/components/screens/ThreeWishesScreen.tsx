import React, { useState } from 'react';
import { ArrowRight, Check, Sparkles } from 'lucide-react';
import { useBirthdayContent } from '../../context/ContentContext';
import { ScreenId } from '../../types';

interface ThreeWishesScreenProps {
  onNavigate: (screen: ScreenId) => void;
  onTriggerBurst?: (variant: 'confetti' | 'hearts') => void;
  isPreview?: boolean;
}

const STAGE_STARS = [
  { left: '10%', top: '16%', size: 13, delay: '0s', duration: '3.4s', heart: false },
  { left: '88%', top: '14%', size: 14, delay: '-1.1s', duration: '4.1s', heart: false },
  { left: '16%', top: '58%', size: 12, delay: '-2.2s', duration: '3.8s', heart: true },
  { left: '82%', top: '54%', size: 12, delay: '-0.6s', duration: '3.5s', heart: true },
  { left: '50%', top: '6%', size: 13, delay: '-1.7s', duration: '4.4s', heart: false },
  { left: '28%', top: '28%', size: 10, delay: '-0.9s', duration: '3.9s', heart: false },
  { left: '72%', top: '26%', size: 10, delay: '-2.6s', duration: '4.2s', heart: false },
];

export const ThreeWishesScreen: React.FC<ThreeWishesScreenProps> = ({
  onNavigate,
}) => {
  const { content } = useBirthdayContent();
  const data = content.threeWishes;
  const wishes = data.wishes;

  const [lampFailed, setLampFailed] = useState<boolean>(false);
  const [genieFailed, setGenieFailed] = useState<boolean>(false);

  const totalCount = wishes.length;

  return (
    <section className="animate-screen-enter relative z-10 min-h-[calc(100svh-76px)] px-4 pt-10 pb-24 sm:px-6 md:px-10 md:pt-14">
      <div className="mx-auto max-w-5xl space-y-12 md:space-y-14">
        {/* 1. Original Editorial Header */}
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

        {/* 2. Original Magic Lamp & Genie Stage */}
        <div className="relative mx-auto flex max-w-2xl flex-col items-center">
          {/* Ambient golden-blush radiance behind lamp & genie */}
          <div
            aria-hidden="true"
            className="animate-lamp-aura pointer-events-none absolute top-6 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(244,210,152,0.48)_0%,rgba(245,198,214,0.3)_48%,transparent_74%)] blur-2xl sm:h-96 sm:w-96"
          />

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

          {/* Genie Emerging Area */}
          <div className="relative z-10 flex flex-col items-center">
            <div className="animate-genie-float">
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

          {/* Ornate Magic Lamp */}
          <div className="relative z-10 flex flex-col items-center">
            <div className="scale-90 sm:scale-95">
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
          </div>

          {/* Original Genie Welcome Message */}
          <div className="relative z-10 mt-4 flex flex-col items-center gap-2 text-center">
            <p className="max-w-[44ch] font-hand text-[30px] leading-snug text-[#8f304d] sm:text-[34px]">
              {data.genieAwakeMessage}
            </p>
          </div>
        </div>

        {/* 3. Original "Your Wishes" Progress Tracker & Three Wish Cards */}
        <div className="space-y-8 md:space-y-10">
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
                {totalCount}/{totalCount} Wishes Completed
              </p>
            </div>

            <div
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={totalCount}
              aria-valuenow={totalCount}
              aria-label={`${totalCount} of ${totalCount} Wishes Completed`}
              className="mt-3.5 h-2.5 w-full overflow-hidden rounded-full bg-[#f4dfe6]"
            >
              <div
                className="h-full w-full rounded-full transition-all duration-700 ease-out"
                style={{
                  background:
                    'linear-gradient(90deg, #df89a5 0%, #c95376 58%, #d6b17e 100%)',
                }}
              />
            </div>
          </div>

          {/* Three Original Wish Cards with Filled Completed Wish Boxes */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3 lg:gap-7">
            {wishes.map((wish, idx) => {
              const wishNumberLabel = String(idx + 1);

              return (
                <article
                  key={wish.id}
                  className="paper-grain relative flex h-full flex-col overflow-hidden rounded-2xl border border-[#dfc08f] bg-gradient-to-b from-[#fffdfa] via-[#fffaf4] to-[#fff2f6] p-6 shadow-[0_18px_40px_-20px_rgba(195,145,78,0.34)] sm:p-7"
                >
                  {/* Delicate top champagne hairline */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-1"
                    style={{
                      background:
                        'linear-gradient(90deg, #e7c288 0%, #d87a98 50%, #e7c288 100%)',
                    }}
                  />

                  {/* Card Header: Number + Golden Check */}
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[13px] font-medium tracking-[0.2em] text-[#a46377] uppercase tabular-nums">
                      {data.wishCardPrefix} {wishNumberLabel}
                    </span>

                    <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#dfb874] bg-gradient-to-br from-[#fff8e8] to-[#f9e7c3] text-[#a87027] shadow-[0_6px_16px_-6px_rgba(198,146,66,0.45)]">
                      <Check className="h-5 w-5" strokeWidth={2.5} aria-hidden="true" />
                    </span>
                  </div>

                  {/* Original Wish Heading */}
                  <h3 className="mt-4 font-serif text-[28px] leading-[1.2] font-medium text-[#3a1d27]">
                    {wish.title}
                  </h3>

                  {/* Subtle Filled Completed Wish Box (no wish text) */}
                  <div className="mt-4 flex-1">
                    <div
                      role="img"
                      aria-label={`${data.wishCardPrefix} ${wishNumberLabel} completed`}
                      className="flex min-h-[124px] h-full w-full items-center justify-center rounded-xl border border-[#ebdcc2] bg-gradient-to-br from-[#fffaf6] via-[#fdf1f4] to-[#f9e5eb]"
                    >
                      <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#e3c393] bg-[#fffcf7] text-[#a87027]">
                        <Check className="h-4 w-4" strokeWidth={2.4} aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* 4. Gentle Continuation into Screen 8 ("Us ♡") */}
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
