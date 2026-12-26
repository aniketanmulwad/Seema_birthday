import React, { useMemo } from 'react';

interface AmbientOverlayProps {
  /** 'soft' for regular screens, 'finale' for elevated sparkles & hearts */
  mode?: 'soft' | 'finale';
}

interface Particle {
  id: number;
  left: string;
  size: number;
  duration: string;
  delay: string;
  driftX: string;
  opacity: number;
  top?: string;
  color: string;
}

const PETAL_COLORS = ['#f8cddb', '#fce1ea', '#f4b6ca', '#ffffff'];
const HEART_COLORS = ['#e58ea9', '#f2b6c9', '#d96e8f'];
const SPARKLE_COLORS = ['#e4c28f', '#f6d5df', '#ffffff'];

export const AmbientOverlay: React.FC<AmbientOverlayProps> = ({ mode = 'soft' }) => {
  const petalCount = mode === 'finale' ? 14 : 9;
  const heartCount = mode === 'finale' ? 11 : 6;
  const sparkleCount = mode === 'finale' ? 16 : 6;

  // Deterministic pseudo-random distribution so particles never jump on re-render
  const petals = useMemo<Particle[]>(() => {
    return Array.from({ length: petalCount }, (_, i) => ({
      id: i,
      left: `${((i * 19 + 7) % 94) + 3}%`,
      size: 10 + (i % 4) * 4,
      duration: `${13 + (i % 5) * 3.2}s`,
      delay: `-${(i * 2.7) % 14}s`,
      driftX: `${(i % 2 === 0 ? 1 : -1) * (18 + (i % 4) * 10)}px`,
      opacity: mode === 'finale' ? 0.72 : 0.48,
      color: PETAL_COLORS[i % PETAL_COLORS.length],
    }));
  }, [petalCount, mode]);

  const hearts = useMemo<Particle[]>(() => {
    return Array.from({ length: heartCount }, (_, i) => ({
      id: i,
      left: `${((i * 23 + 11) % 90) + 5}%`,
      size: 11 + (i % 3) * 5,
      duration: `${15 + (i % 4) * 3.5}s`,
      delay: `-${(i * 3.4) % 15}s`,
      driftX: `${(i % 2 === 0 ? -1 : 1) * (14 + (i % 3) * 9)}px`,
      opacity: mode === 'finale' ? 0.56 : 0.34,
      color: HEART_COLORS[i % HEART_COLORS.length],
    }));
  }, [heartCount, mode]);

  const sparkles = useMemo<Particle[]>(() => {
    return Array.from({ length: sparkleCount }, (_, i) => ({
      id: i,
      left: `${((i * 17 + 9) % 92) + 4}%`,
      top: `${((i * 29 + 13) % 86) + 6}%`,
      size: 8 + (i % 3) * 4,
      duration: `${3.2 + (i % 4) * 1.1}s`,
      delay: `-${(i * 1.3) % 5}s`,
      driftX: '0px',
      opacity: 0.7,
      color: SPARKLE_COLORS[i % SPARKLE_COLORS.length],
    }));
  }, [sparkleCount]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Drifting soft petals */}
      {petals.map((p) => (
        <span
          key={`petal-${p.id}`}
          className="animate-petal absolute top-0 will-change-transform"
          style={
            {
              left: p.left,
              width: `${p.size}px`,
              height: `${p.size * 1.35}px`,
              background: `linear-gradient(145deg, ${p.color}, rgba(255,255,255,0.65))`,
              borderRadius: '72% 18% 72% 18%',
              '--duration': p.duration,
              '--delay': p.delay,
              '--drift-x': p.driftX,
              '--petal-opacity': p.opacity,
              boxShadow: '0 2px 6px rgba(201, 83, 118, 0.08)',
            } as React.CSSProperties
          }
        />
      ))}

      {/* Delicate floating hearts */}
      {hearts.map((h) => (
        <svg
          key={`heart-${h.id}`}
          viewBox="0 0 24 24"
          className="animate-heart-up absolute top-0 will-change-transform"
          style={
            {
              left: h.left,
              width: `${h.size}px`,
              height: `${h.size}px`,
              '--duration': h.duration,
              '--delay': h.delay,
              '--drift-x': h.driftX,
              '--heart-opacity': h.opacity,
              fill: h.color,
            } as React.CSSProperties
          }
        >
          <path d="M12 20.6C12 20.6 3.5 15.1 3.5 8.8C3.5 5.9 5.7 3.7 8.4 3.7C10.1 3.7 11.4 4.6 12 6C12.6 4.6 13.9 3.7 15.6 3.7C18.3 3.7 20.5 5.9 20.5 8.8C20.5 15.1 12 20.6 12 20.6Z" />
        </svg>
      ))}

      {/* Subtle twinkle sparkles */}
      {sparkles.map((s) => (
        <svg
          key={`sparkle-${s.id}`}
          viewBox="0 0 24 24"
          className="animate-twinkle absolute will-change-transform"
          style={
            {
              left: s.left,
              top: s.top,
              width: `${s.size}px`,
              height: `${s.size}px`,
              '--duration': s.duration,
              '--delay': s.delay,
              fill: s.color,
            } as React.CSSProperties
          }
        >
          <path d="M12 1L14.2 9.8L23 12L14.2 14.2L12 23L9.8 14.2L1 12L9.8 9.8L12 1Z" />
        </svg>
      ))}
    </div>
  );
};
