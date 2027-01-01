import React, { useEffect, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Heart, X } from 'lucide-react';
import { useBirthdayContent } from '../../context/ContentContext';
import { MemoryPhoto } from '../../data/birthdayContent';

interface MemoriesScreenProps {
  onNext: () => void;
}

const PolaroidImage: React.FC<{ memory: MemoryPhoto; className?: string }> = ({
  memory,
  className = '',
}) => {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        className={`flex aspect-square w-full flex-col items-center justify-center bg-gradient-to-br from-[#fcebf0] via-[#fff5f8] to-[#f7d8e2] p-6 text-center ${className}`}
      >
        <Heart className="mb-3 h-7 w-7 text-[#c95376]/70" strokeWidth={1.5} />
        <p className="font-serif text-[20px] italic text-[#6b4250]">
          {memory.caption}
        </p>
        <p className="mt-1 text-[13px] text-[#8a606e]">{memory.dateLabel}</p>
      </div>
    );
  }

  return (
    <img
      src={memory.image}
      alt={memory.alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={`aspect-square w-full object-cover ${className}`}
    />
  );
};

export const MemoriesScreen: React.FC<MemoriesScreenProps> = ({ onNext }) => {
  const { content: birthdayContent } = useBirthdayContent();
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const memories = birthdayContent.memories;
  const selectedMemory =
    selectedIndex !== null ? memories[selectedIndex] : null;

  useEffect(() => {
    if (selectedIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedIndex(null);
      if (e.key === 'ArrowRight') {
        setSelectedIndex((prev) =>
          prev === null ? null : (prev + 1) % memories.length
        );
      }
      if (e.key === 'ArrowLeft') {
        setSelectedIndex((prev) =>
          prev === null ? null : (prev - 1 + memories.length) % memories.length
        );
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [selectedIndex, memories.length]);

  const goPrev = () => {
    setSelectedIndex((prev) =>
      prev === null ? null : (prev - 1 + memories.length) % memories.length
    );
  };

  const goNext = () => {
    setSelectedIndex((prev) =>
      prev === null ? null : (prev + 1) % memories.length
    );
  };

  return (
    <section className="animate-screen-enter relative z-10 px-5 py-12 sm:px-8 sm:py-16">
      <div className="mx-auto max-w-6xl">
        {/* Heading */}
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <p className="mb-3 text-[13px] font-medium tracking-[0.24em] text-[#9b6073] uppercase">
            {birthdayContent.memoriesIntro.eyebrow}
          </p>
          <h1
            className="mb-4 font-serif text-[clamp(2.45rem,5.7vw,4rem)] font-medium leading-[1.1] tracking-[-0.02em] text-[#3a1d27]"
            style={{ textWrap: 'balance' }}
          >
            {birthdayContent.memoriesIntro.heading}
          </h1>
          <p className="text-[16px] leading-[1.68] text-[#6b4250] sm:text-[17px]">
            {birthdayContent.memoriesIntro.subheading}
          </p>
        </div>

        {/* Polaroid Responsive Grid */}
        <div className="grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-10 lg:gap-y-14">
          {memories.map((memory, index) => (
            <button
              key={memory.id}
              type="button"
              onClick={() => setSelectedIndex(index)}
              style={
                {
                  '--tilt': `${memory.tilt}deg`,
                } as React.CSSProperties
              }
              className="group paper-grain shadow-polaroid hover:shadow-polaroid-hover relative flex cursor-pointer flex-col rounded-[6px] border border-[#f0dce3] bg-white p-3.5 pb-6 text-left transition-all duration-300 ease-out focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c95376] sm:p-4 sm:pb-7 lg:[transform:rotate(var(--tilt))] lg:hover:[transform:rotate(0deg)_translateY(-6px)] lg:focus-visible:[transform:rotate(0deg)_translateY(-6px)]"
            >
              {/* Soft translucent washi tape strip */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-3 left-1/2 h-6 w-20 -translate-x-1/2 rotate-[-1.5deg] rounded-[2px] border border-white/50 bg-[#f7d9e3]/70 backdrop-blur-[2px]"
              />

              {/* Photo Frame */}
              <div className="overflow-hidden rounded-[3px] bg-[#fbeff3]">
                <PolaroidImage
                  memory={memory}
                  className="transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
              </div>

              {/* Caption Block */}
              <div className="mt-5 px-1">
                <p className="text-[12px] font-medium tracking-[0.14em] text-[#8a606e] uppercase tabular-nums">
                  {memory.dateLabel}
                </p>
                <p className="mt-1.5 font-serif text-[24px] font-medium leading-snug italic text-[#3a1d27] sm:text-[25px]">
                  {memory.caption}
                </p>
              </div>
            </button>
          ))}
        </div>

        {/* Continue Button */}
        <div className="mt-16 flex justify-center">
          <button
            type="button"
            onClick={onNext}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full px-8 py-4 text-[15px] font-medium text-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_18px_36px_-14px_rgba(181,56,95,0.55)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c95376] whitespace-nowrap shrink-0"
            style={{
              background: 'linear-gradient(135deg, #d76386 0%, #be466a 100%)',
              boxShadow: '0 14px 28px -12px rgba(181, 56, 95, 0.44)',
            }}
          >
            {birthdayContent.memoriesIntro.nextButtonLabel}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Fullscreen Editorial Lightbox Modal */}
      {selectedMemory && selectedIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedMemory.caption}
          onClick={() => setSelectedIndex(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2f151f]/55 p-4 backdrop-blur-sm sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-card-reveal paper-grain relative grid w-full max-w-4xl grid-cols-1 overflow-hidden rounded-[24px] border border-[#f0d8e0] bg-[#fffefe] shadow-[0_32px_80px_-20px_rgba(58,29,39,0.45)] md:grid-cols-12"
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={() => setSelectedIndex(null)}
              aria-label="Close photo view"
              className="absolute top-4 right-4 z-20 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#edd5dd] bg-white/92 text-[#3a1d27] transition-colors hover:border-[#c95376] hover:text-[#c95376] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c95376]"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Photo Column */}
            <div className="bg-[#f9ecf0] md:col-span-7">
              <PolaroidImage
                memory={selectedMemory}
                className="h-full max-h-[60svh] md:max-h-[540px]"
              />
            </div>

            {/* Note Column */}
            <div className="flex flex-col justify-between p-6 sm:p-9 md:col-span-5">
              <div className="pr-8 md:pt-6">
                <p className="text-[13px] font-medium tracking-[0.16em] text-[#8a606e] uppercase tabular-nums">
                  {selectedMemory.dateLabel}
                </p>
                <h2 className="mt-3 font-serif text-[32px] font-medium italic leading-tight text-[#3a1d27]">
                  {selectedMemory.caption}
                </h2>
                <span className="mt-5 block h-px w-12 bg-[#e8c3d0]" />
                <p className="mt-5 text-[16px] leading-[1.72] text-[#6b4250]">
                  {selectedMemory.story}
                </p>
              </div>

              {/* Lightbox Navigation */}
              <div className="mt-8 flex items-center justify-between border-t border-[#f0dde4] pt-5">
                <span className="text-[13px] text-[#8a606e] tabular-nums">
                  {selectedIndex + 1} {birthdayContent.memoriesIntro.counterOfLabel} {memories.length}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Previous memory"
                    className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#e6c4cf] bg-white text-[#3a1d27] transition-colors hover:border-[#c95376] hover:text-[#c95376]"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Next memory"
                    className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#e6c4cf] bg-white text-[#3a1d27] transition-colors hover:border-[#c95376] hover:text-[#c95376]"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
