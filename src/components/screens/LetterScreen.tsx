import React, { useState } from 'react';
import { ArrowRight, MailOpen, RotateCcw } from 'lucide-react';
import { useBirthdayContent } from '../../context/ContentContext';

interface LetterScreenProps {
  onNext: () => void;
  onTriggerBurst: (variant: 'confetti' | 'hearts') => void;
}

export const LetterScreen: React.FC<LetterScreenProps> = ({
  onNext,
  onTriggerBurst,
}) => {
  const { content: birthdayContent } = useBirthdayContent();
  const [stage, setStage] = useState<'sealed' | 'opening' | 'open'>('sealed');

  const handleOpenLetter = () => {
    if (stage !== 'sealed') return;
    setStage('opening');
    onTriggerBurst('hearts');
    window.setTimeout(() => {
      setStage('open');
    }, 900);
  };

  const handleFoldBack = () => {
    setStage('sealed');
  };

  return (
    <section className="animate-screen-enter relative z-10 flex min-h-[calc(100svh-76px)] flex-col items-center justify-center px-5 py-12 sm:px-8 sm:py-16">
      <div className="mx-auto flex w-full max-w-3xl flex-col items-center">
        {/* Heading */}
        <div className="mb-10 max-w-xl text-center sm:mb-12">
          <p className="mb-3 text-[13px] font-medium tracking-[0.24em] text-[#9b6073] uppercase">
            {birthdayContent.letterIntro.eyebrow}
          </p>
          <h1
            className="mb-4 font-serif text-[clamp(2.45rem,5.7vw,4rem)] font-medium leading-[1.1] tracking-[-0.02em] text-[#3a1d27]"
            style={{ textWrap: 'balance' }}
          >
            {birthdayContent.letterIntro.heading}
          </h1>
          <p className="text-[16px] leading-[1.68] text-[#6b4250] sm:text-[17px]">
            {birthdayContent.letterIntro.subheading}
          </p>
        </div>

        {/* Sealed / Opening Envelope State */}
        {stage !== 'open' ? (
          <div className="flex w-full flex-col items-center">
            <button
              type="button"
              onClick={handleOpenLetter}
              disabled={stage === 'opening'}
              aria-label="Break the seal and open Seema's birthday letter"
              className="group perspective-1000 relative mb-10 w-full max-w-[340px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-[#c95376] sm:max-w-[440px]"
            >
              <div className="preserve-3d relative aspect-[1.48/1] w-full rounded-[16px]">
                {/* Envelope Back */}
                <div
                  className="shadow-envelope absolute inset-0 rounded-[16px] border border-[#e7b6c6]"
                  style={{
                    background:
                      'linear-gradient(160deg, #fae0e8 0%, #f1c0d1 55%, #e6a8be 100%)',
                  }}
                />

                {/* Inner Blush Liner */}
                <div
                  className="absolute inset-x-[7px] top-[7px] bottom-[28%] rounded-t-[10px]"
                  style={{
                    background:
                      'linear-gradient(180deg, #efd0dc 0%, #fff2f6 100%)',
                  }}
                />

                {/* Emerging Letter Preview */}
                <div
                  className="envelope-letter-card paper-grain absolute inset-x-[7%] bottom-[8%] z-10 flex h-[80%] flex-col items-start rounded-[10px] border border-[#ecd9e0] bg-[#fffefe] p-6 text-left shadow-sm"
                  style={{
                    transform:
                      stage === 'opening'
                        ? 'translate3d(0, -42%, 0)'
                        : 'translate3d(0, 0, 0)',
                  }}
                >
                  <p className="text-[12px] tracking-[0.18em] text-[#8a606e] uppercase">
                    {birthdayContent.letter.date}
                  </p>
                  <p className="mt-2 font-serif text-[26px] italic text-[#3a1d27]">
                    {birthdayContent.letter.salutation}
                  </p>
                  <div className="mt-3 w-full space-y-2 opacity-60">
                    <span className="block h-1.5 w-[92%] rounded-full bg-[#ecd6de]" />
                    <span className="block h-1.5 w-[80%] rounded-full bg-[#ecd6de]" />
                    <span className="block h-1.5 w-[64%] rounded-full bg-[#ecd6de]" />
                  </div>
                </div>

                {/* Left Fold */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-20 rounded-[16px]"
                  style={{
                    clipPath: 'polygon(0 0, 52% 52%, 0 100%)',
                    background:
                      'linear-gradient(120deg, #fce5ed 0%, #f4c8d7 100%)',
                  }}
                />

                {/* Right Fold */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-20 rounded-[16px]"
                  style={{
                    clipPath: 'polygon(100% 0, 48% 52%, 100% 100%)',
                    background:
                      'linear-gradient(240deg, #fbe2eb 0%, #f1c1d1 100%)',
                  }}
                />

                {/* Bottom Fold */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-20 rounded-[16px]"
                  style={{
                    clipPath: 'polygon(0 100%, 50% 46%, 100% 100%)',
                    background:
                      'linear-gradient(180deg, #fff4f7 0%, #f4cad8 100%)',
                    filter: 'drop-shadow(0 -2px 6px rgba(138, 52, 82, 0.08))',
                  }}
                />

                {/* Postal Text on Envelope Face */}
                <p
                  aria-hidden="true"
                  className="pointer-events-none absolute right-5 bottom-4 z-25 font-serif text-[15px] italic text-[#7c4a5b] sm:right-6 sm:bottom-5 sm:text-[17px]"
                >
                  {birthdayContent.letter.stampText}
                </p>

                {/* Top 3D Flap */}
                <div
                  aria-hidden="true"
                  className={`envelope-flap pointer-events-none absolute inset-x-0 top-0 h-[58%] rounded-t-[16px] ${
                    stage === 'opening' ? 'envelope-flap-open z-0' : 'z-30'
                  }`}
                  style={{
                    filter: 'drop-shadow(0 8px 16px rgba(138, 52, 82, 0.14))',
                  }}
                >
                  <div
                    className="h-full w-full rounded-t-[16px]"
                    style={{
                      clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                      background:
                        'linear-gradient(180deg, #f8cfdd 0%, #fbe7ee 92%)',
                    }}
                  />
                </div>

                {/* Wax Heart Seal */}
                <div
                  aria-hidden="true"
                  className={`absolute top-[55%] left-1/2 z-40 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#f5c8d5]/80 transition-transform duration-300 sm:h-16 sm:w-16 ${
                    stage === 'opening'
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
                      className="h-5 w-5 text-[#fff4f7] sm:h-6 sm:w-6"
                      fill="currentColor"
                    >
                      <path d="M12 20.6C12 20.6 3.5 15.1 3.5 8.8C3.5 5.9 5.7 3.7 8.4 3.7C10.1 3.7 11.4 4.6 12 6C12.6 4.6 13.9 3.7 15.6 3.7C18.3 3.7 20.5 5.9 20.5 8.8C20.5 15.1 12 20.6 12 20.6Z" />
                    </svg>
                  </div>
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={handleOpenLetter}
              disabled={stage === 'opening'}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full px-8 py-4 text-[15px] font-medium text-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_18px_36px_-14px_rgba(181,56,95,0.55)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c95376] disabled:opacity-90 whitespace-nowrap shrink-0"
              style={{
                background: 'linear-gradient(135deg, #d76386 0%, #be466a 100%)',
                boxShadow: '0 14px 28px -12px rgba(181, 56, 95, 0.44)',
              }}
            >
              <MailOpen className="h-4 w-4" aria-hidden="true" />
              {stage === 'opening'
                ? birthdayContent.letterIntro.openingButtonLabel
                : birthdayContent.letterIntro.openButtonLabel}
            </button>
          </div>
        ) : (
          /* Revealed Full Romantic Letter Stationery */
          <div className="animate-card-reveal flex w-full max-w-2xl flex-col items-center">
            <article className="paper-grain shadow-keepsake relative w-full rounded-[22px] border border-[#efd4de] bg-[#fffefe] px-7 py-10 sm:px-14 sm:py-14">
              {/* Subtle top heart ornament */}
              <div className="mb-8 flex items-center justify-between border-b border-[#f2dfe6] pb-5">
                <p className="text-[13px] font-medium tracking-[0.2em] text-[#8a606e] uppercase">
                  {birthdayContent.letter.date}
                </p>
                <svg
                  viewBox="0 0 24 24"
                  className="h-5 w-5 text-[#d9698b]"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M12 20.6C12 20.6 3.5 15.1 3.5 8.8C3.5 5.9 5.7 3.7 8.4 3.7C10.1 3.7 11.4 4.6 12 6C12.6 4.6 13.9 3.7 15.6 3.7C18.3 3.7 20.5 5.9 20.5 8.8C20.5 15.1 12 20.6 12 20.6Z" />
                </svg>
              </div>

              {/* Salutation */}
              <h2 className="mb-6 font-serif text-[32px] font-medium italic text-[#3a1d27] sm:text-[38px]">
                {birthdayContent.letter.salutation}
              </h2>

              {/* Personal Photograph — integrated naturally between greeting and letter paragraphs */}
              {birthdayContent.letter.photo && birthdayContent.letter.photo.trim() !== '' && (
                <figure className="mx-auto mt-6 mb-8 w-full max-w-[260px] sm:mt-7 sm:mb-9 sm:max-w-[300px]">
                  <div className="rounded-[14px] border border-[#efd9e1] bg-[#fffefe] p-2.5 shadow-[0_14px_34px_-14px_rgba(124,48,74,0.22)] transition-transform duration-500 ease-out sm:p-3 sm:-rotate-[0.8deg] sm:hover:rotate-0">
                    <div className="aspect-[3/4] w-full overflow-hidden rounded-[9px] bg-[#f8eef1]">
                      <img
                        src={birthdayContent.letter.photo}
                        alt={birthdayContent.letter.photoAlt}
                        referrerPolicy="no-referrer"
                        loading="eager"
                        className="h-full w-full object-cover object-[50%_26%]"
                      />
                    </div>
                  </div>
                </figure>
              )}

              {/* Body Paragraphs */}
              <div className="space-y-6 font-serif text-[21.5px] leading-[1.78] text-[#4c2835] sm:text-[23px]">
                {birthdayContent.letter.paragraphs.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>

              {/* Closing & Signature */}
              {(birthdayContent.letter.closing.trim() ||
                birthdayContent.letter.signature.trim()) && (
                <div className="mt-10 border-t border-[#f2dfe6] pt-6">
                  {birthdayContent.letter.closing.trim() && (
                    <p className="font-serif text-[22px] italic text-[#6b4250]">
                      {birthdayContent.letter.closing}
                    </p>
                  )}
                  {birthdayContent.letter.signature.trim() && (
                    <p className="mt-2 font-serif text-[30px] font-medium italic text-[#c95376]">
                      {birthdayContent.letter.signature}
                    </p>
                  )}
                </div>
              )}
            </article>

            {/* Actions */}
            <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
              <button
                type="button"
                onClick={onNext}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full px-8 py-4 text-[15px] font-medium text-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_18px_36px_-14px_rgba(181,56,95,0.55)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c95376] whitespace-nowrap shrink-0"
                style={{
                  background: 'linear-gradient(135deg, #d76386 0%, #be466a 100%)',
                  boxShadow: '0 14px 28px -12px rgba(181, 56, 95, 0.44)',
                }}
              >
                {birthdayContent.letterIntro.nextButtonLabel}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={handleFoldBack}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#e3bcc9] bg-white/90 px-6 py-4 text-[15px] font-medium text-[#3a1d27] transition-colors hover:border-[#c95376] hover:text-[#c95376] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c95376] whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                {birthdayContent.letterIntro.foldButtonLabel}
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
