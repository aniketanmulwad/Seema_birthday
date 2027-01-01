import React, { useState } from 'react';
import { ArrowRight, Heart } from 'lucide-react';
import { useBirthdayContent } from '../../context/ContentContext';

interface ReasonsScreenProps {
  onNext: () => void;
}

export const ReasonsScreen: React.FC<ReasonsScreenProps> = ({ onNext }) => {
  const { content: birthdayContent } = useBirthdayContent();
  const [openedIds, setOpenedIds] = useState<string[]>([]);
  const reasons = birthdayContent.reasons;
  const allOpened = openedIds.length === reasons.length;

  const toggleCard = (id: string) => {
    setOpenedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleToggleAll = () => {
    if (allOpened) {
      setOpenedIds([]);
    } else {
      setOpenedIds(reasons.map((r) => r.id));
    }
  };

  return (
    <section className="animate-screen-enter relative z-10 px-5 py-12 sm:px-8 sm:py-16">
      <div className="mx-auto max-w-6xl">
        {/* Heading */}
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <p className="mb-3 text-[13px] font-medium tracking-[0.24em] text-[#9b6073] uppercase">
            {birthdayContent.reasonsIntro.eyebrow}
          </p>
          <h1
            className="mb-4 font-serif text-[clamp(2.45rem,5.7vw,4rem)] font-medium leading-[1.1] tracking-[-0.02em] text-[#3a1d27]"
            style={{ textWrap: 'balance' }}
          >
            {birthdayContent.reasonsIntro.heading}
          </h1>
          <p className="text-[16px] leading-[1.68] text-[#6b4250] sm:text-[17px]">
            {birthdayContent.reasonsIntro.subheading}
          </p>

          {/* Quiet progress line & Reveal all link */}
          <div className="mt-6 flex items-center justify-center gap-4 text-[13px] text-[#8a606e] sm:text-sm">
            <span className="tabular-nums">
              {openedIds.length} {birthdayContent.reasonsIntro.counterOfLabel}{' '}
              {reasons.length} {birthdayContent.reasonsIntro.counterOpenedLabel}
            </span>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={handleToggleAll}
              className="cursor-pointer font-medium text-[#c95376] underline decoration-[#e7b5c5] underline-offset-4 transition-colors hover:text-[#9c3252] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c95376]"
            >
              {allOpened
                ? birthdayContent.reasonsIntro.foldAllLabel
                : birthdayContent.reasonsIntro.revealAllLabel}
            </button>
          </div>
        </div>

        {/* Interactive Heart-Shaped Keepsake Grid */}
        <div className="mx-auto grid max-w-sm grid-cols-1 gap-5 sm:max-w-2xl sm:grid-cols-2 sm:gap-6 lg:max-w-none lg:grid-cols-4 lg:gap-6">
          {reasons.map((reason) => {
            const isOpen = openedIds.includes(reason.id);
            return (
              <button
                key={reason.id}
                type="button"
                onClick={() => toggleCard(reason.id)}
                aria-expanded={isOpen}
                aria-label={`${reason.number}. ${reason.title} — ${isOpen ? 'hide note' : 'reveal note'}`}
                className="group perspective-1000 relative h-[276px] w-full cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c95376] sm:h-[292px]"
              >
                <div
                  className={`preserve-3d relative h-full w-full transition-transform duration-600 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isOpen ? 'rotate-y-180' : ''
                  }`}
                >
                  {/* FRONT: Sculpted Heart-Shaped Card */}
                  <div className="backface-hidden absolute inset-0 flex flex-col items-center justify-center p-2 transition-transform duration-200 group-hover:-translate-y-1">
                    <div className="relative flex h-full w-full items-center justify-center">
                      <svg
                        viewBox="0 0 220 200"
                        className="h-full w-full max-w-[235px] drop-shadow-[0_16px_28px_rgba(165,68,100,0.22)] transition-all duration-200 group-hover:drop-shadow-[0_22px_34px_rgba(165,68,100,0.3)]"
                        aria-hidden="true"
                      >
                        <defs>
                          <linearGradient
                            id={`heartGrad-${reason.id}`}
                            x1="0%"
                            y1="0%"
                            x2="100%"
                            y2="100%"
                          >
                            <stop offset="0%" stopColor="#fff4f7" />
                            <stop offset="48%" stopColor="#f9d2df" />
                            <stop offset="100%" stopColor="#efb2c6" />
                          </linearGradient>
                        </defs>
                        {/* Outer sculpted heart */}
                        <path
                          d="M110 186C110 186 18 128 18 66C18 33 44 10 74 10C92 10 103 20 110 34C117 20 128 10 146 10C176 10 202 33 202 66C202 128 110 186 110 186Z"
                          fill={`url(#heartGrad-${reason.id})`}
                          stroke="#fffefe"
                          strokeWidth="4"
                        />
                        {/* Delicate embossed inner rim */}
                        <path
                          d="M110 171C110 171 31 120 31 66C31 40 50 22 74 22C90 22 102 31 110 47C118 31 130 22 146 22C170 22 189 40 189 66C189 120 110 171 110 171Z"
                          fill="none"
                          stroke="rgba(255,255,255,0.68)"
                          strokeWidth="1.5"
                          strokeDasharray="4 4"
                        />
                      </svg>

                      {/* Heart Label Overlay */}
                      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 pb-4 text-center">
                        <span className="font-serif text-[34px] font-medium leading-none text-[#8f304d] tabular-nums">
                          {reason.number}
                        </span>
                        <span className="mt-2 font-serif text-[20px] italic leading-snug text-[#4e2231]">
                          {reason.title}
                        </span>
                        <span className="mt-3 text-[12px] font-medium tracking-[0.18em] text-[#8f304d]/80 uppercase">
                          {birthdayContent.reasonsIntro.tapToOpenLabel}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* BACK: Readable Ivory Keepsake Message Card */}
                  <div className="backface-hidden rotate-y-180 paper-grain shadow-keepsake absolute inset-0 flex flex-col justify-between rounded-[22px] border border-[#efd0db] bg-[#fffefe] p-6">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-[13px] font-medium tracking-[0.16em] text-[#8a606e] tabular-nums">
                          {birthdayContent.reasonsIntro.reasonCardPrefix} {reason.number}
                        </span>
                        <Heart
                          className="h-4 w-4 fill-[#e78ea9] text-[#d9698b]"
                          aria-hidden="true"
                        />
                      </div>
                      <h2 className="mt-3 font-serif text-[24px] font-medium italic leading-tight text-[#c95376]">
                        {reason.title}
                      </h2>
                      <p className="mt-3 text-[15px] leading-[1.68] text-[#4f2c38]">
                        {reason.message}
                      </p>
                    </div>
                    <p className="pt-3 text-[12px] font-medium tracking-[0.14em] text-[#9b7180] uppercase">
                      {birthdayContent.reasonsIntro.tapToFoldLabel}
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Continue Button */}
        <div className="mt-14 flex justify-center">
          <button
            type="button"
            onClick={onNext}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full px-8 py-4 text-[15px] font-medium text-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_18px_36px_-14px_rgba(181,56,95,0.55)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c95376] whitespace-nowrap shrink-0"
            style={{
              background: 'linear-gradient(135deg, #d76386 0%, #be466a 100%)',
              boxShadow: '0 14px 28px -12px rgba(181, 56, 95, 0.44)',
            }}
          >
            {birthdayContent.reasonsIntro.nextButtonLabel}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
};
