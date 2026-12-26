import { useCallback, useEffect, useState } from 'react';
import { AmbientOverlay } from './components/AmbientOverlay';
import { BurstVariant, CelebrationBurst } from './components/CelebrationBurst';
import { TopNav } from './components/TopNav';
import { CelebrationScreen } from './components/screens/CelebrationScreen';
import { FinalScreen } from './components/screens/FinalScreen';
import { LandingScreen } from './components/screens/LandingScreen';
import { LetterScreen } from './components/screens/LetterScreen';
import { LittlePlaceUsScreen } from './components/screens/LittlePlaceUsScreen';
import { MemoriesScreen } from './components/screens/MemoriesScreen';
import { ReasonsScreen } from './components/screens/ReasonsScreen';
import { ScreenId } from './types';

function BirthdayExperience() {
  const [activeScreen, setActiveScreen] = useState<ScreenId>('landing');
  const [burst, setBurst] = useState<{ key: number; variant: BurstVariant }>({
    key: 0,
    variant: 'hearts',
  });

  const triggerBurst = useCallback((variant: BurstVariant = 'hearts') => {
    setBurst((prev) => ({ key: prev.key + 1, variant }));
  }, []);

  const navigateTo = useCallback((screen: ScreenId) => {
    setActiveScreen(screen);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Gentle welcome heart sparkle upon arriving at Final Surprise or Screen 7
  useEffect(() => {
    if (activeScreen === 'final' || activeScreen === 'us') {
      const id = window.setTimeout(() => {
        triggerBurst('hearts');
      }, 320);
      return () => window.clearTimeout(id);
    }
  }, [activeScreen, triggerBurst]);

  return (
    <div className="relative min-h-[100svh] overflow-x-clip text-[#3a1d27]">
      {/* Delicate ambient floating petals, hearts & sparkles */}
      <AmbientOverlay
        mode={activeScreen === 'final' || activeScreen === 'us' ? 'finale' : 'soft'}
      />

      {/* Triggerable celebration bursts (confetti or hearts) */}
      <CelebrationBurst burstKey={burst.key} variant={burst.variant} />

      {/* Whisper-thin navigation inside experience screens */}
      {activeScreen !== 'landing' && (
        <TopNav activeScreen={activeScreen} onNavigate={navigateTo} />
      )}

      {/* Active Screen */}
      <main>
        {activeScreen === 'landing' && (
          <LandingScreen
            onOpenSurprise={() => navigateTo('celebration')}
            onTriggerBurst={triggerBurst}
          />
        )}

        {activeScreen === 'celebration' && (
          <CelebrationScreen
            onNext={() => navigateTo('memories')}
            onTriggerBurst={triggerBurst}
          />
        )}

        {activeScreen === 'memories' && (
          <MemoriesScreen onNext={() => navigateTo('reasons')} />
        )}

        {activeScreen === 'reasons' && (
          <ReasonsScreen onNext={() => navigateTo('letter')} />
        )}

        {activeScreen === 'letter' && (
          <LetterScreen
            onNext={() => navigateTo('final')}
            onTriggerBurst={triggerBurst}
          />
        )}

        {activeScreen === 'final' && (
          <FinalScreen
            onNavigate={navigateTo}
            onTriggerBurst={triggerBurst}
          />
        )}

        {activeScreen === 'us' && (
          <LittlePlaceUsScreen
            onNavigate={navigateTo}
            onTriggerBurst={triggerBurst}
          />
        )}
      </main>
    </div>
  );
}

export default BirthdayExperience;
