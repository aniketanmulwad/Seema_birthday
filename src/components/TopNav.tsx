import React from 'react';
import { useBirthdayContent } from '../context/ContentContext';
import { ScreenId } from '../types';

interface TopNavProps {
  activeScreen: ScreenId;
  onNavigate: (screen: ScreenId) => void;
}

export const TopNav: React.FC<TopNavProps> = ({ activeScreen, onNavigate }) => {
  const { content } = useBirthdayContent();
  const navItems: { id: ScreenId; label: string }[] = [
    { id: 'celebration', label: content.navigation.celebration },
    { id: 'memories', label: content.navigation.memories },
    { id: 'reasons', label: content.navigation.reasons },
    { id: 'letter', label: content.navigation.letter },
    { id: 'final', label: content.navigation.final },
    { id: 'wishes', label: content.navigation.wishes },
    { id: 'us', label: content.navigation.us },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-[#e9c8d3]/55 bg-[#fff8fa]/82 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-5 py-3.5 sm:px-8">
        {/* Zone 1: Single-line editorial wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('landing')}
          className="cursor-pointer font-serif text-[22px] font-semibold tracking-tight text-[#3a1d27] transition-colors hover:text-[#c95376] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c95376] whitespace-nowrap shrink-0 sm:text-[26px]"
        >
          {content.brandTitle}
        </button>

        {/* Zone 2: Desktop single-line text links */}
        <nav
          aria-label="Birthday chapters"
          className="hidden items-center gap-6 md:flex"
        >
          {navItems.map((item) => {
            const isActive = activeScreen === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative cursor-pointer py-1 text-[15px] font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c95376] ${
                  isActive
                    ? 'text-[#c95376]'
                    : 'text-[#6b4250] hover:text-[#3a1d27]'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-0.5 h-px bg-[#c95376] transition-transform duration-200 ${
                    isActive ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary/return action */}
        <button
          type="button"
          onClick={() => onNavigate('landing')}
          className="cursor-pointer rounded-full border border-[#e3bcc9] bg-white/85 px-4 py-2 text-[13px] font-medium text-[#3a1d27] transition-colors hover:border-[#c95376] hover:text-[#c95376] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c95376] whitespace-nowrap shrink-0 sm:text-[15px]"
        >
          {content.navigation.envelopeButtonLabel}
        </button>
      </div>

      {/* Mobile compact single-line chapter strip (keeps total fixed height well under 15% of viewport) */}
      <nav
        aria-label="Mobile chapters"
        className="soft-scroll flex items-center justify-between gap-2 overflow-x-auto border-t border-[#eed3dc]/45 px-4 py-2 md:hidden"
      >
        {navItems.map((item) => {
          const isActive = activeScreen === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`relative cursor-pointer px-2 py-1 text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                isActive
                  ? 'text-[#c95376]'
                  : 'text-[#6b4250]'
              }`}
            >
              {item.label}
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-2 bottom-0 h-px bg-[#c95376]"
                />
              )}
            </button>
          );
        })}
      </nav>
    </header>
  );
};
