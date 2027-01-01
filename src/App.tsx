import { useCallback, useEffect, useState } from 'react';
import { Lock, Pause, Play } from 'lucide-react';
import { AmbientOverlay } from './components/AmbientOverlay';
import { BurstVariant, CelebrationBurst } from './components/CelebrationBurst';
import { WebsiteTextEditor } from './components/editor/WebsiteTextEditor';
import { TopNav } from './components/TopNav';
import { CelebrationScreen } from './components/screens/CelebrationScreen';
import { FinalScreen } from './components/screens/FinalScreen';
import { LandingScreen } from './components/screens/LandingScreen';
import { LetterScreen } from './components/screens/LetterScreen';
import { LittlePlaceUsScreen } from './components/screens/LittlePlaceUsScreen';
import { MemoriesScreen } from './components/screens/MemoriesScreen';
import { ReasonsScreen } from './components/screens/ReasonsScreen';
import { ThreeWishesScreen } from './components/screens/ThreeWishesScreen';
import { useBirthdayContent } from './context/ContentContext';
import { ScreenId } from './types';
import { audioController, AudioSnapshot } from './utils/audioController';

// Set to true whenever you want to restore the Edit Website button and panel.
const SHOW_EDIT_WEBSITE = true;

interface AppProps {
  onLock?: () => void;
}

function BirthdayExperience({ onLock }: AppProps) {
  const { content } = useBirthdayContent();
  const [activeScreen, setActiveScreen] = useState<ScreenId>('landing');
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const editorVisible = SHOW_EDIT_WEBSITE && isEditorOpen;
  const [audioState, setAudioState] = useState<AudioSnapshot>(() =>
    audioController.getSnapshot()
  );
  const [burst, setBurst] = useState<{ key: number; variant: BurstVariant }>({
    key: 0,
    variant: 'hearts',
  });

  // Subscribe to the persistent audio singleton and attempt immediate autoplay on load
  useEffect(() => {
    const unsubscribe = audioController.subscribe(() => {
      setAudioState(audioController.getSnapshot());
    });
    audioController.initAutoplay();
    return unsubscribe;
  }, []);

  // Pause audio while the temporary Website Text Editor is open and resume on close
  useEffect(() => {
    audioController.setEditorOpen(editorVisible);
  }, [editorVisible]);

  const activeTrack = activeScreen === 'us' ? 'us' : 'bg';
  const currentTrackHasError = audioState.trackErrors[activeTrack];

  const handlePlayActiveTrack = useCallback(() => {
    audioController.playActiveTrack();
  }, []);

  const handleTogglePlayback = useCallback(() => {
    audioController.togglePlayback();
  }, []);

  const triggerBurst = useCallback((variant: BurstVariant = 'hearts') => {
    setBurst((prev) => ({ key: prev.key + 1, variant }));
  }, []);

  const navigateTo = useCallback((screen: ScreenId) => {
    // Switch tracks synchronously inside the click/tap gesture for mobile Safari/Chrome
    audioController.setScreen(screen);
    setActiveScreen(screen);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Gentle welcome heart sparkle upon arriving at Final Surprise or Screen 7
  useEffect(() => {
    if (!editorVisible && (activeScreen === 'final' || activeScreen === 'us')) {
      const id = window.setTimeout(() => {
        triggerBurst('hearts');
      }, 320);
      return () => window.clearTimeout(id);
    }
  }, [activeScreen, editorVisible, triggerBurst]);

  if (editorVisible) {
    return (
      <WebsiteTextEditor
        currentScreen={activeScreen}
        onClose={() => {
          setIsEditorOpen(false);
          window.scrollTo({ top: 0, behavior: 'auto' });
        }}
      />
    );
  }

  return (
    <div className="relative min-h-[100svh] overflow-x-clip text-[#3a1d27]">
      {/* Delicate ambient floating petals, hearts & sparkles */}
      <AmbientOverlay
        mode={
          activeScreen === 'final' ||
          activeScreen === 'wishes' ||
          activeScreen === 'us'
            ? 'finale'
            : 'soft'
        }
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

        {activeScreen === 'wishes' && (
          <ThreeWishesScreen
            onNavigate={navigateTo}
            onTriggerBurst={triggerBurst}
          />
        )}

        {activeScreen === 'us' && (
          <LittlePlaceUsScreen
            onNavigate={navigateTo}
            onTriggerBurst={triggerBurst}
            showPlaySongFallback={
              audioState.autoplayBlocked &&
              !audioState.isPlaying &&
              !audioState.trackErrors.us
            }
            onPlaySong={handlePlayActiveTrack}
          />
        )}
      </main>

      {/* Unified floating play/pause control (sits neatly at bottom-right while editor is hidden) */}
      {!currentTrackHasError && (
        <div
          data-audio-ignore-unlock
          className={`fixed right-4 z-40 sm:right-6 ${
            SHOW_EDIT_WEBSITE
              ? 'bottom-[68px] sm:bottom-[72px]'
              : 'bottom-4 sm:bottom-6'
          }`}
        >
          <button
            type="button"
            onClick={handleTogglePlayback}
            aria-label={audioState.isPlaying ? 'Pause music' : 'Play music'}
            aria-pressed={audioState.isPlaying}
            className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-[#e5c2ce] bg-[#fffafd]/92 px-4 text-[13px] font-medium text-[#4d2a36] shadow-[0_10px_28px_-10px_rgba(124,48,74,0.28)] backdrop-blur-md transition-all duration-200 hover:border-[#c95376] hover:text-[#c95376] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c95376] whitespace-nowrap shrink-0"
          >
            {audioState.isPlaying ? (
              <>
                <Pause
                  className="h-3.5 w-3.5 fill-current text-[#c95376]"
                  aria-hidden="true"
                />
                <span>{content.littlePlaceUs.audioPauseLabel}</span>
              </>
            ) : (
              <>
                <Play
                  className="h-3.5 w-3.5 fill-current text-[#c95376]"
                  aria-hidden="true"
                />
                <span>{content.littlePlaceUs.audioPlayLabel}</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* Subtle lock / sign-out control at bottom-left */}
      {onLock && (
        <button
          type="button"
          data-audio-ignore-unlock
          onClick={() => {
            audioController.stopAndReset();
            onLock();
          }}
          aria-label="Lock website"
          className="fixed left-4 bottom-4 z-40 inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-[#e5c2ce]/85 bg-[#fffafd]/88 px-3.5 text-[13px] font-medium text-[#6b4250] shadow-[0_8px_24px_-10px_rgba(124,48,74,0.22)] backdrop-blur-md transition-all duration-200 hover:border-[#c95376] hover:text-[#c95376] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c95376] whitespace-nowrap shrink-0 sm:left-6 sm:bottom-6"
        >
          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Lock</span>
        </button>
      )}

      {/* Small temporary floating button opening the Website Text Editor (hidden when SHOW_EDIT_WEBSITE is false) */}
      {SHOW_EDIT_WEBSITE && (
        <button
          type="button"
          data-audio-ignore-unlock
          onClick={() => {
            setIsEditorOpen(true);
            window.scrollTo({ top: 0, behavior: 'auto' });
          }}
          className="fixed right-4 bottom-4 z-40 inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-zinc-200/90 bg-white/94 px-3.5 text-[13px] font-medium text-zinc-700 shadow-[0_8px_24px_-10px_rgba(24,24,27,0.28)] backdrop-blur-md transition-all duration-200 hover:border-[#b84264] hover:text-[#b84264] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b84264] whitespace-nowrap shrink-0 sm:right-6 sm:bottom-6"
        >
          <span>Edit Website</span>
        </button>
      )}
    </div>
  );
}

export default function App({ onLock }: AppProps) {
  return <BirthdayExperience onLock={onLock} />;
}
