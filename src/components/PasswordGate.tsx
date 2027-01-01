import React, { useState } from 'react';
import { Eye, EyeOff, Heart, Lock } from 'lucide-react';
import { AmbientOverlay } from './AmbientOverlay';

interface PasswordGateProps {
  configured: boolean;
  onUnlockSuccess: () => Promise<void>;
}

export const PasswordGate: React.FC<PasswordGateProps> = ({
  configured,
  onUnlockSuccess,
}) => {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(
    configured
      ? null
      : 'This little world is almost ready. Please set SITE_PASSWORD in your server environment variables.'
  );

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;

    if (!password) {
      setErrorMessage('Please enter our secret password first.');
      return;
    }

    setSubmitting(true);
    setErrorMessage(null);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'fetch',
        },
        body: JSON.stringify({ password }),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        retryAfterSeconds?: number;
      };

      if (!response.ok || !payload.ok) {
        if (response.status === 429 && payload.retryAfterSeconds) {
          const mins = Math.max(1, Math.ceil(payload.retryAfterSeconds / 60));
          setErrorMessage(
            `Too many tries right now. Please wait about ${mins} ${mins === 1 ? 'minute' : 'minutes'} and try again.`
          );
        } else {
          setErrorMessage(
            payload.error || 'That password did not match. Please try again.'
          );
        }
        setPassword('');
        setSubmitting(false);
        return;
      }

      setPassword('');
      await onUnlockSuccess();
    } catch {
      setErrorMessage('Could not reach the server right now. Please try again.');
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-[100svh] items-center justify-center overflow-x-clip px-5 py-12 text-[#3a1d27] sm:px-8">
      {/* Subtle drifting petals, floating hearts & golden sparkles */}
      <AmbientOverlay mode="soft" />

      <main className="animate-screen-enter relative z-10 w-full max-w-[460px]">
        <div className="paper-grain shadow-envelope relative overflow-hidden rounded-[28px] border border-[#f0d0dc] bg-[#fffefe]/90 px-7 py-10 text-center backdrop-blur-md sm:px-10 sm:py-12">
          {/* Delicate stationery corner ornaments */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-4 left-4 h-5 w-5 border-t border-l border-[#e3b8c7]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-4 right-4 h-5 w-5 border-t border-r border-[#e3b8c7]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-4 left-4 h-5 w-5 border-b border-l border-[#e3b8c7]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-4 bottom-4 h-5 w-5 border-r border-b border-[#e3b8c7]"
          />

          {/* Raised wax-seal inspired medallion */}
          <div className="mb-6 flex justify-center">
            <div
              className="animate-gentle-bob flex h-16 w-16 items-center justify-center rounded-full border border-[#f5c8d5]/85 sm:h-[70px] sm:w-[70px]"
              style={{
                background:
                  'radial-gradient(circle at 32% 28%, #e47b99 0%, #c84f73 56%, #a63759 100%)',
                boxShadow:
                  '0 10px 24px -6px rgba(138, 42, 72, 0.42), inset 0 2px 3px rgba(255, 255, 255, 0.35), inset 0 -3px 6px rgba(92, 22, 46, 0.3)',
              }}
              aria-hidden="true"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-full border border-white/30 sm:h-12 sm:w-12">
                <Lock
                  className="h-5 w-5 text-[#fff4f7] drop-shadow-sm sm:h-[22px] sm:w-[22px]"
                  strokeWidth={1.9}
                />
              </div>
            </div>
          </div>

          {/* Eyebrow */}
          <p className="mb-2.5 text-[12px] font-medium tracking-[0.26em] text-[#9b6073] uppercase sm:text-[13px]">
            A Private Keepsake
          </p>

          {/* Main romantic heading */}
          <h1
            className="mb-3 font-serif text-[clamp(2.25rem,6vw,3rem)] leading-[1.08] font-medium tracking-[-0.02em] text-[#3a1d27]"
            style={{ textWrap: 'balance' }}
          >
            A Little World for Seema
          </h1>

          {/* Gentle subtext */}
          <p className="mx-auto mb-7 max-w-[30ch] font-serif text-[20px] leading-snug italic text-[#6b4250] sm:text-[22px]">
            Enter our secret word to step inside.
          </p>

          {/* Delicate divider */}
          <div className="mb-7 flex items-center justify-center gap-3" aria-hidden="true">
            <span className="h-px w-12 bg-gradient-to-r from-transparent to-[#e5bdca]" />
            <Heart className="h-3.5 w-3.5 fill-[#e996b0] text-[#c95376]" />
            <span className="h-px w-12 bg-gradient-to-l from-transparent to-[#e5bdca]" />
          </div>

          {/* Password form */}
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="relative">
              <label htmlFor="site-password-input" className="sr-only">
                Password
              </label>
              <input
                id="site-password-input"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errorMessage && configured) setErrorMessage(null);
                }}
                autoComplete="current-password"
                autoFocus
                disabled={submitting || !configured}
                placeholder="Enter password…"
                className="w-full rounded-full border border-[#e7c4d0] bg-white/92 py-3.5 pr-12 pl-5 text-center text-[16px] text-[#3a1d27] placeholder:text-[#b28a97] shadow-[inset_0_1px_2px_rgba(124,48,74,0.05)] transition-all duration-200 focus:border-[#c95376] focus:outline-none focus:ring-3 focus:ring-[#c95376]/15 disabled:cursor-not-allowed disabled:opacity-70"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute top-1/2 right-3 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-[#9b6c7b] transition-colors hover:bg-[#fff0f5] hover:text-[#c95376] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c95376]"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>

            {errorMessage && (
              <p
                role="alert"
                className="animate-card-reveal px-2 text-[14px] leading-relaxed text-[#a63759]"
              >
                {errorMessage}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting || !configured}
              className="mt-1 inline-flex w-full cursor-pointer items-center justify-center rounded-full px-7 py-4 text-[15px] font-medium tracking-[0.015em] text-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_18px_36px_-14px_rgba(181,56,95,0.58)] active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c95376] sm:text-base"
              style={{
                background: 'linear-gradient(135deg, #d76386 0%, #be466a 100%)',
                boxShadow: '0 14px 28px -12px rgba(181, 56, 95, 0.45)',
              }}
            >
              {submitting ? 'Unlocking…' : 'Unlock Our Little World ♡'}
            </button>
          </form>

          {/* Quiet closing whisper */}
          <p className="mt-7 font-hand text-[22px] leading-none text-[#9b6073]">
            Protected with love, just for us
          </p>
        </div>
      </main>
    </div>
  );
};
