import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, RotateCcw, Wind } from 'lucide-react';
import { useBirthdayContent } from '../../context/ContentContext';

interface CelebrationScreenProps {
  onNext: () => void;
  onTriggerBurst: (variant: 'confetti' | 'hearts') => void;
}

export const CelebrationScreen: React.FC<CelebrationScreenProps> = ({
  onNext,
  onTriggerBurst,
}) => {
  const { content: birthdayContent } = useBirthdayContent();
  const CANDLE_COUNT = birthdayContent.celebration.candleCount;
  const [litCandles, setLitCandles] = useState<boolean[]>(() =>
    Array(CANDLE_COUNT).fill(true)
  );
  const [smokeTicks, setSmokeTicks] = useState<number[]>(() =>
    Array(CANDLE_COUNT).fill(0)
  );
  const [isBlowing, setIsBlowing] = useState(false);
  const [wishRevealed, setWishRevealed] = useState(false);
  const timeoutsRef = useRef<number[]>([]);

  const remainingCount = litCandles.filter(Boolean).length;
  const allOut = remainingCount === 0;

  useEffect(() => {
    return () => {
      timeoutsRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const extinguishSingle = (index: number) => {
    setLitCandles((prev) => {
      if (!prev[index]) return prev;
      const next = [...prev];
      next[index] = false;
      const nowAllOut = next.every((lit) => !lit);
      if (nowAllOut) {
        window.setTimeout(() => {
          setWishRevealed(true);
          onTriggerBurst('confetti');
        }, 280);
      }
      return next;
    });
    setSmokeTicks((prev) => {
      const next = [...prev];
      next[index] += 1;
      return next;
    });
  };

  const handleBlowAll = () => {
    if (isBlowing || allOut) return;
    setIsBlowing(true);
    timeoutsRef.current.forEach((id) => window.clearTimeout(id));
    timeoutsRef.current = [];

    const indicesToBlow = litCandles
      .map((lit, idx) => (lit ? idx : -1))
      .filter((idx) => idx !== -1);

    indicesToBlow.forEach((candleIdx, step) => {
      const t = window.setTimeout(() => {
        setLitCandles((prev) => {
          const next = [...prev];
          next[candleIdx] = false;
          return next;
        });
        setSmokeTicks((prev) => {
          const next = [...prev];
          next[candleIdx] += 1;
          return next;
        });
        if (step === indicesToBlow.length - 1) {
          setIsBlowing(false);
          setWishRevealed(true);
          onTriggerBurst('confetti');
        }
      }, step * 145);
      timeoutsRef.current.push(t);
    });
  };

  const handleRelight = () => {
    timeoutsRef.current.forEach((id) => window.clearTimeout(id));
    timeoutsRef.current = [];
    setIsBlowing(false);
    setWishRevealed(false);
    setLitCandles(Array(CANDLE_COUNT).fill(true));
  };

  const candlePositions = [20, 35, 50, 65, 80];

  return (
    <section className="animate-screen-enter relative z-10 flex min-h-[calc(100svh-76px)] flex-col items-center justify-center px-5 py-12 text-center sm:px-8 sm:py-16">
      <div className="mx-auto flex w-full max-w-3xl flex-col items-center">
        {/* Chapter eyebrow */}
        <p className="mb-3 text-[13px] font-medium tracking-[0.24em] text-[#9b6073] uppercase">
          {birthdayContent.celebration.eyebrow}
        </p>

        {/* Heading */}
        <h1
          className="mb-4 font-serif text-[clamp(2.65rem,6.7vw,4.5rem)] font-medium leading-[1.08] tracking-[-0.02em] text-[#3a1d27]"
          style={{ textWrap: 'balance' }}
        >
          {birthdayContent.celebration.heading}
        </h1>

        <p className="mb-10 max-w-lg text-[16px] leading-[1.68] text-[#6b4250] sm:text-[17px]">
          {birthdayContent.celebration.subheading}
        </p>

        {/* Handcrafted Pastel Tiered Birthday Cake */}
        <div
          className="relative mb-10 flex w-full max-w-[340px] flex-col items-center pt-16 sm:max-w-[390px] sm:pt-20"
          aria-label="Birthday cake with interactive candles"
        >
          {/* Ambient candle glow backdrop */}
          {!allOut && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-4 left-1/2 h-32 w-64 -translate-x-1/2 rounded-full transition-opacity duration-500"
              style={{
                background:
                  'radial-gradient(circle, rgba(255, 224, 155, 0.42) 0%, rgba(255, 200, 175, 0.16) 48%, rgba(255,255,255,0) 75%)',
              }}
            />
          )}

          {/* Top Tier Container (Candles sit flush on top of this) */}
          <div className="relative z-20 w-[64%]">
            {/* Interactive Candles */}
            <div className="absolute inset-x-0 bottom-[96%] h-16 sm:h-20">
              {candlePositions.map((leftPct, index) => {
                const isLit = litCandles[index];
                const smokeKey = smokeTicks[index];
                const heights = ['h-12 sm:h-14', 'h-14 sm:h-16', 'h-16 sm:h-[72px]', 'h-14 sm:h-16', 'h-12 sm:h-14'];
                return (
                  <button
                    key={`candle-${index}`}
                    type="button"
                    onClick={() => extinguishSingle(index)}
                    aria-label={
                      isLit
                        ? `Blow out candle ${index + 1}`
                        : `Candle ${index + 1} is blown out`
                    }
                    className={`group absolute bottom-0 flex -translate-x-1/2 flex-col items-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c95376] ${
                      isLit ? 'cursor-pointer' : 'cursor-default'
                    }`}
                    style={{ left: `${leftPct}%` }}
                  >
                    {/* Flame & Warm Glow */}
                    <div className="relative h-8 w-8">
                      {isLit ? (
                        <>
                          <span
                            aria-hidden="true"
                            className="animate-glow absolute bottom-0 left-1/2 h-9 w-9 rounded-full"
                            style={{
                              background:
                                'radial-gradient(circle, rgba(255, 211, 112, 0.65) 0%, rgba(255, 166, 120, 0.2) 55%, transparent 75%)',
                            }}
                          />
                          <span
                            aria-hidden="true"
                            className="animate-flame absolute bottom-0.5 left-1/2 h-6 w-3.5 origin-bottom rounded-[50%_50%_50%_50%/68%_68%_32%_32%]"
                            style={{
                              background:
                                'radial-gradient(circle at 50% 72%, #fff8dc 0%, #ffd06d 45%, #f3885e 92%)',
                              boxShadow: '0 0 10px rgba(255, 189, 89, 0.7)',
                            }}
                          />
                        </>
                      ) : (
                        smokeKey > 0 && (
                          <div
                            key={`smoke-${index}-${smokeKey}`}
                            aria-hidden="true"
                            className="pointer-events-none absolute bottom-0 left-1/2"
                          >
                            <span
                              className="animate-smoke absolute bottom-0 left-1/2 h-3.5 w-3.5 rounded-full bg-[#cbb6be]/60 blur-[2px]"
                              style={{ '--smoke-drift': `${index % 2 === 0 ? 12 : -12}px` } as React.CSSProperties}
                            />
                            <span
                              className="animate-smoke absolute bottom-1 left-1/2 h-2.5 w-2.5 rounded-full bg-[#e3d2d8]/75 blur-[1px]"
                              style={
                                {
                                  animationDelay: '0.16s',
                                  '--smoke-drift': `${index % 2 === 0 ? -9 : 10}px`,
                                } as React.CSSProperties
                              }
                            />
                          </div>
                        )
                      )}
                    </div>

                    {/* Wick */}
                    <span className="h-1.5 w-[2px] rounded-full bg-[#5a3c43]" />

                    {/* Tapered Candle Stick */}
                    <span
                      className={`relative block w-3 rounded-t-[4px] border-x border-white/60 transition-transform duration-150 ${heights[index]} ${
                        isLit ? 'group-hover:scale-105' : ''
                      }`}
                      style={{
                        background:
                          index % 2 === 0
                            ? 'repeating-linear-gradient(135deg, #fffdf9 0px, #fffdf9 5px, #f2b7ca 5px, #f2b7ca 9px)'
                            : 'repeating-linear-gradient(135deg, #fffdf9 0px, #fffdf9 5px, #e3c18c 5px, #e3c18c 8px)',
                        boxShadow: 'inset -2px 0 4px rgba(154, 72, 100, 0.14)',
                      }}
                    />
                  </button>
                );
              })}
            </div>

            {/* Top Tier Surface */}
            <div className="relative h-20 overflow-hidden rounded-t-[16px] border border-[#f2d6df] bg-gradient-to-b from-[#fffefe] via-[#fff6f9] to-[#fae8ef] shadow-sm sm:h-24">
              {/* Soft Scalloped Cream Frosting Drip */}
              <div className="flex items-start">
                {Array.from({ length: 7 }).map((_, i) => (
                  <span
                    key={`drip-${i}`}
                    className="block flex-1 rounded-b-full bg-white shadow-[0_2px_4px_rgba(165,86,112,0.08)]"
                    style={{ height: i % 2 === 0 ? '20px' : '13px' }}
                  />
                ))}
              </div>

              {/* Tiny pastel rosebuds across top tier */}
              <div className="absolute inset-x-0 bottom-3 flex items-center justify-around px-4">
                <span className="h-2.5 w-2.5 rounded-full bg-[#e389a6]" />
                <span className="h-2 w-2 rounded-full bg-[#f4c6d5]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#d86f90]" />
                <span className="h-2 w-2 rounded-full bg-[#f4c6d5]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#e389a6]" />
              </div>
            </div>
          </div>

          {/* Pearl Piping Seam */}
          <div className="relative z-30 -mt-1.5 flex w-[68%] items-center justify-between px-1">
            {Array.from({ length: 13 }).map((_, i) => (
              <span
                key={`pearl-top-${i}`}
                className="h-2.5 w-2.5 rounded-full border border-[#edd5dd] bg-[#fffefe] shadow-xs"
              />
            ))}
          </div>

          {/* Bottom Tier */}
          <div
            className="relative z-10 -mt-1 h-28 w-[90%] overflow-hidden rounded-t-[14px] rounded-b-[6px] border border-[#edc7d4] sm:h-32"
            style={{
              background:
                'linear-gradient(180deg, #fce3ec 0%, #f5c7d7 68%, #edb4c8 100%)',
              boxShadow: 'inset 0 -8px 18px rgba(154, 62, 92, 0.14)',
            }}
          >
            {/* Delicate Vertical Ribbing (luxury bakery finish) */}
            <div
              aria-hidden="true"
              className="absolute inset-0 opacity-35"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(90deg, rgba(255,255,255,0.65) 0px, rgba(255,255,255,0.65) 2px, transparent 2px, transparent 16px)',
              }}
            />

            {/* Delicate Satin Ribbon Band */}
            <div
              className="absolute inset-x-0 bottom-4 flex h-4 items-center justify-center"
              style={{
                background:
                  'linear-gradient(90deg, #d76386 0%, #e788a5 50%, #d76386 100%)',
                boxShadow: '0 2px 6px rgba(132, 42, 71, 0.18)',
              }}
            >
              {/* Small ribbon bow in center */}
              <div className="relative flex items-center justify-center">
                <span className="h-4 w-5 -rotate-12 rounded-[50%_10%_50%_50%] bg-[#c94f74]" />
                <span className="z-10 h-3 w-3 rounded-full bg-[#b83f64]" />
                <span className="h-4 w-5 rotate-12 rounded-[10%_50%_50%_50%] bg-[#c94f74]" />
              </div>
            </div>
          </div>

          {/* Cake Pedestal Plate */}
          <div className="relative z-20 flex w-full flex-col items-center">
            <div
              className="h-4 w-[100%] rounded-full border border-[#edd9df] bg-gradient-to-b from-white to-[#f6eaee]"
              style={{
                boxShadow: '0 8px 18px -6px rgba(124, 52, 77, 0.2)',
              }}
            />
            <div className="h-6 w-[30%] rounded-b-[10px] border-x border-b border-[#edd9df] bg-gradient-to-b from-[#f9eff2] to-[#ead9df]" />
            <div className="h-2.5 w-[50%] rounded-full bg-gradient-to-b from-white to-[#e9d5dc] shadow-[0_12px_24px_-8px_rgba(124,52,77,0.28)]" />
          </div>
        </div>

        {/* Wish Revealed Note OR Interaction Hint */}
        <div className="mb-8 min-h-[92px] max-w-xl">
          {wishRevealed ? (
            <div className="animate-card-reveal rounded-[24px] border border-[#f0cdd9] bg-white/88 px-6 py-5 shadow-keepsake backdrop-blur-sm sm:px-8">
              <p className="font-serif text-[26px] font-medium italic text-[#c95376] sm:text-[28px]">
                {birthdayContent.celebration.wishRevealedTitle}
              </p>
              <p className="mt-2.5 text-[15px] leading-[1.7] text-[#6b4250] sm:text-[16px]">
                {birthdayContent.celebration.wishRevealedBody}
              </p>
            </div>
          ) : (
            <p className="text-[15px] leading-relaxed text-[#8a606e] sm:text-base">
              {remainingCount === CANDLE_COUNT
                ? birthdayContent.celebration.hintIdle
                : remainingCount === 1
                ? birthdayContent.celebration.hintRemainingSingle
                : birthdayContent.celebration.hintRemainingMultiple.replace(
                    '{count}',
                    String(remainingCount)
                  )}
            </p>
          )}
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center justify-center gap-3.5">
          {!allOut ? (
            <button
              type="button"
              onClick={handleBlowAll}
              disabled={isBlowing}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full px-7 py-3.5 text-[15px] font-medium text-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_16px_32px_-12px_rgba(181,56,95,0.55)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c95376] disabled:opacity-80 whitespace-nowrap shrink-0"
              style={{
                background: 'linear-gradient(135deg, #d76386 0%, #be466a 100%)',
                boxShadow: '0 12px 26px -12px rgba(181, 56, 95, 0.44)',
              }}
            >
              <Wind className="h-4 w-4" aria-hidden="true" />
              {isBlowing
                ? birthdayContent.celebration.blowingLabel
                : remainingCount === CANDLE_COUNT
                ? birthdayContent.celebration.blowButtonLabel
                : remainingCount === 1
                ? birthdayContent.celebration.blowRemainingSingle
                : birthdayContent.celebration.blowRemainingMultiple.replace(
                    '{count}',
                    String(remainingCount)
                  )}
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={onNext}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full px-7 py-3.5 text-[15px] font-medium text-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_16px_32px_-12px_rgba(181,56,95,0.55)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c95376] whitespace-nowrap shrink-0"
                style={{
                  background: 'linear-gradient(135deg, #d76386 0%, #be466a 100%)',
                  boxShadow: '0 12px 26px -12px rgba(181, 56, 95, 0.44)',
                }}
              >
                {birthdayContent.celebration.nextButtonLabel}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={handleRelight}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#e3bcc9] bg-white/90 px-6 py-3.5 text-[15px] font-medium text-[#3a1d27] transition-colors hover:border-[#c95376] hover:text-[#c95376] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c95376] whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                {birthdayContent.celebration.relightButtonLabel}
              </button>
            </>
          )}

          {!allOut && (
            <button
              type="button"
              onClick={onNext}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#e3bcc9] bg-white/85 px-6 py-3.5 text-[15px] font-medium text-[#6b4250] transition-colors hover:border-[#c95376] hover:text-[#3a1d27] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c95376] whitespace-nowrap shrink-0"
            >
              {birthdayContent.celebration.skipButtonLabel}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </section>
  );
};
