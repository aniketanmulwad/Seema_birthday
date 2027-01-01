import React, { useState } from 'react';
import { useBirthdayContent } from '../../context/ContentContext';

interface LandingScreenProps {
  onOpenSurprise: () => void;
  onTriggerBurst: (variant: 'confetti' | 'hearts') => void;
}

export const LandingScreen: React.FC<LandingScreenProps> = ({
  onOpenSurprise,
  onTriggerBurst,
}) => {
  const { content: birthdayContent } = useBirthdayContent();
  const [isOpening, setIsOpening] = useState(false);

  const handleOpen = () => {
    if (isOpening) return;
    setIsOpening(true);
    onTriggerBurst('hearts');
    window.setTimeout(() => {
      onOpenSurprise();
    }, 1050);
  };

  return (
    <section className="animate-screen-enter relative z-10 flex min-h-[100svh] flex-col items-center justify-center px-6 py-12 text-center sm:px-8">
      <div className="mx-auto flex w-full max-w-2xl flex-col items-center">
        {/* Eyebrow */}
        <p className="mb-4 text-[13px] font-medium tracking-[0.26em] text-[#9b6073] uppercase sm:text-sm">
          {birthdayContent.landing.eyebrow}
        </p>

        {/* Main Hero Heading */}
        <h1
          className="mb-10 font-serif text-[clamp(3rem,7.2vw,5.15rem)] font-medium leading-[1.06] tracking-[-0.02em] text-[#3a1d27] sm:mb-12"
          style={{ textWrap: 'balance' }}
        >
          {birthdayContent.landing.heading}
        </h1>

        {/* Tactile Animated Pink Envelope with Heart Wax Seal */}
        <button
          type="button"
          onClick={handleOpen}
          disabled={isOpening}
          aria-label="Open your birthday envelope"
          className={`group perspective-1000 relative mb-10 w-full max-w-[320px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-[#c95376] sm:mb-12 sm:max-w-[376px] ${
            isOpening ? '' : 'animate-gentle-bob'
          }`}
        >
          <div className="preserve-3d relative aspect-[1.46/1] w-full rounded-[14px]">
            {/* Outer Envelope Back + Soft Shadow */}
            <div
              className="shadow-envelope absolute inset-0 rounded-[14px] border border-[#eab9c9]"
              style={{
                background:
                  'linear-gradient(165deg, #f9d5e1 0%, #f1bdd0 55%, #e8abc1 100%)',
              }}
            />

            {/* Inside Lining (visible when flap lifts) */}
            <div
              className="absolute inset-x-[6px] top-[6px] bottom-[30%] overflow-hidden rounded-t-[10px]"
              style={{
                background:
                  'linear-gradient(180deg, #f4c8d8 0%, #fcebf1 100%)',
              }}
            />

            {/* Sliding Ivory Letter Card */}
            <div
              className="envelope-letter-card paper-grain absolute inset-x-[8%] bottom-[10%] z-10 flex h-[78%] flex-col items-center justify-center rounded-[10px] border border-[#edd8df] bg-[#fffdfd] px-5 text-center shadow-sm"
              style={{
                transform: isOpening
                  ? 'translate3d(0, -48%, 0)'
                  : 'translate3d(0, 0, 0)',
              }}
            >
              <svg
                viewBox="0 0 24 24"
                className="mb-2 h-5 w-5 text-[#c95376]"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M12 20.6C12 20.6 3.5 15.1 3.5 8.8C3.5 5.9 5.7 3.7 8.4 3.7C10.1 3.7 11.4 4.6 12 6C12.6 4.6 13.9 3.7 15.6 3.7C18.3 3.7 20.5 5.9 20.5 8.8C20.5 15.1 12 20.6 12 20.6Z" />
              </svg>
              <p className="font-serif text-[22px] italic text-[#3a1d27] sm:text-[26px]">
                {birthdayContent.landing.envelopeNote}
              </p>
              <span className="mt-1.5 h-px w-12 bg-[#e8c3d0]" />
              <p className="mt-1.5 text-[12px] tracking-[0.18em] text-[#8a606e] uppercase">
                {birthdayContent.landing.envelopeTag}
              </p>
            </div>

            {/* Left Envelope Fold */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-20 rounded-[14px]"
              style={{
                clipPath: 'polygon(0 0, 52% 52%, 0 100%)',
                background:
                  'linear-gradient(115deg, #fce2eb 0%, #f5cbd9 100%)',
              }}
            />

            {/* Right Envelope Fold */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-20 rounded-[14px]"
              style={{
                clipPath: 'polygon(100% 0, 48% 52%, 100% 100%)',
                background:
                  'linear-gradient(245deg, #fbe0e9 0%, #f3c4d4 100%)',
              }}
            />

            {/* Bottom Envelope Fold */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-20 rounded-[14px]"
              style={{
                clipPath: 'polygon(0 100%, 50% 45%, 100% 100%)',
                background:
                  'linear-gradient(180deg, #fff1f5 0%, #f6cedc 100%)',
                filter: 'drop-shadow(0 -2px 5px rgba(138, 52, 82, 0.08))',
              }}
            />

            {/* Top Triangular 3D Flap */}
            <div
              aria-hidden="true"
              className={`envelope-flap pointer-events-none absolute inset-x-0 top-0 h-[58%] rounded-t-[14px] ${
                isOpening ? 'envelope-flap-open z-0' : 'z-30'
              }`}
              style={{
                filter: 'drop-shadow(0 8px 14px rgba(138, 52, 82, 0.14))',
              }}
            >
              <div
                className="h-full w-full rounded-t-[14px]"
                style={{
                  clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                  background:
                    'linear-gradient(180deg, #f9d1df 0%, #fbe7ee 92%)',
                }}
              />
            </div>

            {/* Raised Heart Wax Seal */}
            <div
              aria-hidden="true"
              className={`absolute top-[54%] left-1/2 z-40 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#f5c8d5]/80 transition-transform duration-300 sm:h-16 sm:w-16 ${
                isOpening
                  ? 'animate-seal-break'
                  : 'group-hover:scale-108'
              }`}
              style={{
                background:
                  'radial-gradient(circle at 32% 28%, #e47b99 0%, #c84f73 56%, #a63759 100%)',
                boxShadow:
                  '0 8px 20px -4px rgba(138, 42, 72, 0.45), inset 0 2px 3px rgba(255, 255, 255, 0.35), inset 0 -3px 6px rgba(92, 22, 46, 0.35)',
              }}
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-full border border-white/30 sm:h-11 sm:w-11">
                <svg
                  viewBox="0 0 24 24"
                  className="h-5 w-5 text-[#fff4f7] drop-shadow-sm sm:h-6 sm:w-6"
                  fill="currentColor"
                >
                  <path d="M12 20.6C12 20.6 3.5 15.1 3.5 8.8C3.5 5.9 5.7 3.7 8.4 3.7C10.1 3.7 11.4 4.6 12 6C12.6 4.6 13.9 3.7 15.6 3.7C18.3 3.7 20.5 5.9 20.5 8.8C20.5 15.1 12 20.6 12 20.6Z" />
                </svg>
              </div>
            </div>
          </div>
        </button>

        {/* Subtext */}
        <p className="mb-8 max-w-md font-serif text-[22px] leading-snug italic text-[#6b4250] sm:text-[26px]">
          {birthdayContent.landing.subtext}
        </p>

        {/* Primary CTA Button */}
        <button
          type="button"
          onClick={handleOpen}
          disabled={isOpening}
          className="cursor-pointer rounded-full px-8 py-4 text-[15px] font-medium tracking-[0.02em] text-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_18px_36px_-14px_rgba(181,56,95,0.58)] active:translate-y-0 disabled:cursor-default disabled:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c95376] whitespace-nowrap shrink-0 sm:px-9 sm:text-base"
          style={{
            background: 'linear-gradient(135deg, #d76386 0%, #be466a 100%)',
            boxShadow: '0 14px 28px -12px rgba(181, 56, 95, 0.45)',
          }}
        >
          {isOpening
            ? birthdayContent.landing.openingLabel
            : birthdayContent.landing.buttonLabel}
        </button>
      </div>
    </section>
  );
};
