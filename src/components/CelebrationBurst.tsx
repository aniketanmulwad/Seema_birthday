import React, { useMemo } from 'react';

export type BurstVariant = 'confetti' | 'hearts';

interface CelebrationBurstProps {
  /** Increment to trigger a fresh burst */
  burstKey: number;
  variant?: BurstVariant;
}

const CONFETTI_COLORS = [
  '#c95376',
  '#eda8be',
  '#f8d1de',
  '#e3be8a',
  '#ffffff',
  '#db7a98',
];

export const CelebrationBurst: React.FC<CelebrationBurstProps> = ({
  burstKey,
  variant = 'confetti',
}) => {
  const pieces = useMemo(() => {
    if (burstKey === 0) return [];
    const count = variant === 'confetti' ? 38 : 24;
    return Array.from({ length: count }, (_, i) => {
      const seed = (i * 37 + burstKey * 19) % 100;
      const spreadX = ((seed / 100) * 2 - 1) * (variant === 'confetti' ? 42 : 44);
      const isHeart = variant === 'hearts' || i % 4 === 0;
      return {
        id: `${burstKey}-${i}`,
        left: `${variant === 'confetti' ? 12 + ((i * 7.1) % 76) : 18 + ((i * 11.3) % 64)}%`,
        top: variant === 'confetti' ? '12%' : '66%',
        burstX: `${spreadX * 4.5}px`,
        burstY:
          variant === 'confetti'
            ? `${58 + (seed % 34)}vh`
            : `${-160 - (seed % 280)}px`,
        rot: `${(i % 2 === 0 ? 1 : -1) * (200 + seed * 3)}deg`,
        scale: `${0.75 + (seed % 45) / 100}`,
        duration: `${variant === 'confetti' ? 2.4 + (i % 5) * 0.35 : 2 + (i % 4) * 0.32}s`,
        delay: `${(i % 8) * 0.06}s`,
        size: isHeart ? 12 + (i % 3) * 5 : 6 + (i % 3) * 3,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        isHeart,
        isRibbon: !isHeart && i % 2 === 0,
      };
    });
  }, [burstKey, variant]);

  if (burstKey === 0 || pieces.length === 0) return null;

  return (
    <div
      key={burstKey}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
    >
      {pieces.map((p) =>
        p.isHeart ? (
          <svg
            key={p.id}
            viewBox="0 0 24 24"
            className={
              variant === 'hearts'
                ? 'animate-heart-shower absolute will-change-transform'
                : 'animate-confetti absolute will-change-transform'
            }
            style={
              {
                left: p.left,
                top: p.top,
                width: `${p.size}px`,
                height: `${p.size}px`,
                fill: p.color,
                '--burst-x': p.burstX,
                '--burst-y': p.burstY,
                '--burst-rot': p.rot,
                '--burst-scale': p.scale,
                '--duration': p.duration,
                '--delay': p.delay,
              } as React.CSSProperties
            }
          >
            <path d="M12 20.6C12 20.6 3.5 15.1 3.5 8.8C3.5 5.9 5.7 3.7 8.4 3.7C10.1 3.7 11.4 4.6 12 6C12.6 4.6 13.9 3.7 15.6 3.7C18.3 3.7 20.5 5.9 20.5 8.8C20.5 15.1 12 20.6 12 20.6Z" />
          </svg>
        ) : (
          <span
            key={p.id}
            className="animate-confetti absolute will-change-transform"
            style={
              {
                left: p.left,
                top: p.top,
                width: p.isRibbon ? `${p.size * 1.9}px` : `${p.size}px`,
                height: p.isRibbon ? `${p.size * 0.65}px` : `${p.size}px`,
                borderRadius: p.isRibbon ? '2px' : '9999px',
                backgroundColor: p.color,
                boxShadow: p.color === '#ffffff' ? '0 0 0 1px rgba(201,83,118,0.18)' : undefined,
                '--burst-x': p.burstX,
                '--burst-y': p.burstY,
                '--burst-rot': p.rot,
                '--duration': p.duration,
                '--delay': p.delay,
              } as React.CSSProperties
            }
          />
        )
      )}
    </div>
  );
};
