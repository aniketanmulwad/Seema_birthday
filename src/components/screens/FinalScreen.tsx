import React from 'react';
import { Heart, RotateCcw } from 'lucide-react';
import { useBirthdayContent } from '../../context/ContentContext';
import { ScreenId } from '../../types';

interface FinalScreenProps {
  onNavigate: (screen: ScreenId) => void;
  onTriggerBurst: (variant: 'confetti' | 'hearts') => void;
}

export const FinalScreen: React.FC<FinalScreenProps> = ({
  onNavigate,
  onTriggerBurst,
}) => {
  const { content: birthdayContent } = useBirthdayContent();
  return (
    <section className="animate-screen-enter relative z-10 flex min-h-[calc(100svh-76px)] flex-col items-center justify-center px-6 py-16 text-center sm:px-8">
      <div className="mx-auto flex w-full max-w-3xl flex-col items-center">
        {/* Delicate Heart Ornament Divider */}
        <div className="mb-8 flex items-center gap-4" aria-hidden="true">
          <span className="h-px w-14 bg-gradient-to-r from-transparent to-[#dfaec0] sm:w-20" />
          <Heart className="h-6 w-6 fill-[#e78ea9] text-[#c95376]" strokeWidth={1.5} />
          <span className="h-px w-14 bg-gradient-to-l from-transparent to-[#dfaec0] sm:w-20" />
        </div>

        {/* Eyebrow */}
        <p className="mb-5 text-xs font-medium tracking-[0.26em] text-[#9b6073] uppercase sm:text-[13px]">
          {birthdayContent.final.eyebrow}
        </p>

        {/* Final Message */}
        <h1
          className="mb-6 font-serif text-[clamp(2.55rem,6.5vw,4.65rem)] font-medium leading-[1.09] tracking-[-0.02em] text-[#3a1d27]"
          style={{ textWrap: 'balance' }}
        >
          {birthdayContent.final.heading}
        </h1>

        <p className="mb-6 max-w-xl text-[16px] leading-relaxed text-[#6b4250] sm:text-lg">
          {birthdayContent.final.subheading}
        </p>

        <p className="mb-11 font-serif text-2xl italic text-[#c95376] sm:text-[28px]">
          {birthdayContent.final.signature}
        </p>

        {/* Finale Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-3.5">
          <button
            type="button"
            onClick={() => onTriggerBurst('hearts')}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full px-8 py-4 text-sm font-medium text-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_18px_36px_-14px_rgba(181,56,95,0.58)] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c95376] whitespace-nowrap shrink-0"
            style={{
              background: 'linear-gradient(135deg, #d76386 0%, #be466a 100%)',
              boxShadow: '0 14px 28px -12px rgba(181, 56, 95, 0.45)',
            }}
          >
            <Heart className="h-4 w-4 fill-white/90" aria-hidden="true" />
            {birthdayContent.final.showerButtonLabel}
          </button>

          <button
            type="button"
            onClick={() => onNavigate('landing')}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#e3bcc9] bg-white/90 px-7 py-4 text-sm font-medium text-[#3a1d27] transition-colors hover:border-[#c95376] hover:text-[#c95376] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c95376] whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            {birthdayContent.final.replayButtonLabel}
          </button>
        </div>

        {/* Continuation into Screen 7 — Personal Outing Corner */}
        <div className="mt-7">
          <button
            type="button"
            onClick={() => onNavigate('us')}
            className="group inline-flex cursor-pointer items-center gap-2 font-serif text-xl italic text-[#9e3f5e] underline decoration-[#e5b3c4] underline-offset-6 transition-colors hover:text-[#c95376] hover:decoration-[#c95376] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c95376]"
          >
            {birthdayContent.littlePlaceUs.openFromFinaleLabel}
          </button>
        </div>

        {/* Quiet Revisit Links */}
        <footer className="mt-16 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-medium text-[#8a606e] sm:text-[13px]">
          <button
            type="button"
            onClick={() => onNavigate('celebration')}
            className="cursor-pointer transition-colors hover:text-[#c95376]"
          >
            {birthdayContent.final.footerLinks.celebration}
          </button>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => onNavigate('memories')}
            className="cursor-pointer transition-colors hover:text-[#c95376]"
          >
            {birthdayContent.final.footerLinks.memories}
          </button>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => onNavigate('reasons')}
            className="cursor-pointer transition-colors hover:text-[#c95376]"
          >
            {birthdayContent.final.footerLinks.reasons}
          </button>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => onNavigate('letter')}
            className="cursor-pointer transition-colors hover:text-[#c95376]"
          >
            {birthdayContent.final.footerLinks.letter}
          </button>
        </footer>
      </div>
    </section>
  );
};
