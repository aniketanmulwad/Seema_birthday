import { ScreenId } from '../types';

export const BACKGROUND_SONG_SRC = '/audio/birthday-background.mp3';
export const US_SONG_SRC = '/audio/lost-in-love.mp3';
const AUDIO_VOLUME = 0.65;

export type AudioTrack = 'bg' | 'us';

export interface AudioSnapshot {
  activeTrack: AudioTrack;
  isPlaying: boolean;
  autoplayBlocked: boolean;
  trackErrors: Record<AudioTrack, boolean>;
}

// Persistent module-level HTMLAudioElement singletons (never recreated on React re-renders)
let bgAudio: HTMLAudioElement | null = null;
let usAudio: HTMLAudioElement | null = null;

let initialized = false;
let hasAttemptedInitialAutoplay = false;
let unlockListenersAttached = false;
let lifecycleListenersAttached = false;

let activeTrack: AudioTrack = 'bg';
let prevTrack: AudioTrack | null = null;
let userPaused = false;
let editorOpen = false;
let pageHidden = false;
let resumeOnReturn = false;
let isPlaying = false;
let autoplayBlocked = false;
let trackErrors: Record<AudioTrack, boolean> = { bg: false, us: false };

const listeners = new Set<() => void>();

function emit(): void {
  listeners.forEach((listener) => listener());
}

function getAudioElement(track: AudioTrack): HTMLAudioElement | null {
  return track === 'us' ? usAudio : bgAudio;
}

function isPageVisible(): boolean {
  if (typeof document === 'undefined') return true;
  return document.visibilityState !== 'hidden';
}

function isAnyAudioPlaying(): boolean {
  return Boolean(
    isPlaying || (bgAudio && !bgAudio.paused) || (usAudio && !usAudio.paused)
  );
}

function pauseAllAudio(): void {
  if (bgAudio && !bgAudio.paused) {
    bgAudio.pause();
  }
  if (usAudio && !usAudio.paused) {
    usAudio.pause();
  }
  isPlaying = false;
}

function resetAudioTimeSafely(audio: HTMLAudioElement): void {
  if (audio.currentTime === 0) return;
  try {
    audio.currentTime = 0;
  } catch {
    // Ignore if metadata is not yet loaded on mobile browsers
  }
}

function handleFirstInteraction(event: Event): void {
  const target = event.target as HTMLElement | null;
  if (target?.closest('[data-audio-ignore-unlock]')) return;
  if (pageHidden || !isPageVisible() || userPaused || editorOpen) return;

  const audio = getAudioElement(activeTrack);
  if (!audio || !audio.paused) {
    removeUnlockListeners();
    return;
  }

  playTrack(activeTrack);
}

const UNLOCK_LISTENER_OPTIONS: AddEventListenerOptions = {
  capture: true,
  passive: true,
};

function attachUnlockListeners(): void {
  if (
    typeof document === 'undefined' ||
    unlockListenersAttached ||
    pageHidden ||
    !isPageVisible() ||
    userPaused ||
    editorOpen ||
    isPlaying
  ) {
    return;
  }

  unlockListenersAttached = true;
  document.addEventListener(
    'pointerdown',
    handleFirstInteraction,
    UNLOCK_LISTENER_OPTIONS
  );
  document.addEventListener(
    'touchstart',
    handleFirstInteraction,
    UNLOCK_LISTENER_OPTIONS
  );
  document.addEventListener(
    'keydown',
    handleFirstInteraction,
    UNLOCK_LISTENER_OPTIONS
  );
}

function removeUnlockListeners(): void {
  if (typeof document === 'undefined' || !unlockListenersAttached) return;

  unlockListenersAttached = false;
  document.removeEventListener(
    'pointerdown',
    handleFirstInteraction,
    UNLOCK_LISTENER_OPTIONS
  );
  document.removeEventListener(
    'touchstart',
    handleFirstInteraction,
    UNLOCK_LISTENER_OPTIONS
  );
  document.removeEventListener(
    'keydown',
    handleFirstInteraction,
    UNLOCK_LISTENER_OPTIONS
  );
}

function handleVisibilityChange(): void {
  if (document.visibilityState === 'hidden') {
    const shouldResume =
      !userPaused && !editorOpen && (isAnyAudioPlaying() || resumeOnReturn);
    resumeOnReturn = shouldResume;
    pageHidden = true;
    removeUnlockListeners();
    pauseAllAudio();
    emit();
    return;
  }

  // Tab became visible again
  pageHidden = false;
  if (editorOpen || userPaused || trackErrors[activeTrack]) {
    emit();
    return;
  }

  if (resumeOnReturn) {
    playTrack(activeTrack);
    return;
  }

  if (autoplayBlocked && !isPlaying) {
    attachUnlockListeners();
  }
  emit();
}

function handlePageHide(event: PageTransitionEvent): void {
  const shouldResume =
    event.persisted &&
    !userPaused &&
    !editorOpen &&
    (isAnyAudioPlaying() || resumeOnReturn);
  resumeOnReturn = shouldResume;
  pageHidden = true;
  removeUnlockListeners();
  pauseAllAudio();
  emit();
}

function handlePageShow(event: PageTransitionEvent): void {
  pageHidden = !isPageVisible();
  if (
    event.persisted &&
    !pageHidden &&
    !editorOpen &&
    !userPaused &&
    resumeOnReturn &&
    !trackErrors[activeTrack]
  ) {
    playTrack(activeTrack);
    return;
  }
  emit();
}

function handleBeforeUnload(): void {
  resumeOnReturn = false;
  pageHidden = true;
  removeUnlockListeners();
  pauseAllAudio();
}

function attachLifecycleListeners(): void {
  if (
    lifecycleListenersAttached ||
    typeof window === 'undefined' ||
    typeof document === 'undefined'
  ) {
    return;
  }
  lifecycleListenersAttached = true;
  pageHidden = !isPageVisible();

  document.addEventListener('visibilitychange', handleVisibilityChange);
  window.addEventListener('pagehide', handlePageHide);
  window.addEventListener('pageshow', handlePageShow);
  window.addEventListener('beforeunload', handleBeforeUnload);
}

function createPersistentAudio(src: string): HTMLAudioElement {
  const audio = new Audio(src);
  audio.loop = true;
  audio.preload = 'auto';
  audio.volume = AUDIO_VOLUME;
  audio.muted = false;
  return audio;
}

function ensureInitialized(): void {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  attachLifecycleListeners();

  bgAudio = createPersistentAudio(BACKGROUND_SONG_SRC);
  usAudio = createPersistentAudio(US_SONG_SRC);

  bgAudio.addEventListener('play', () => {
    if (pageHidden || !isPageVisible() || editorOpen || userPaused || activeTrack !== 'bg') {
      bgAudio?.pause();
      return;
    }
    if (usAudio && !usAudio.paused) {
      usAudio.pause();
    }
    isPlaying = true;
    resumeOnReturn = true;
    autoplayBlocked = false;
    if (trackErrors.bg) {
      trackErrors = { ...trackErrors, bg: false };
    }
    removeUnlockListeners();
    emit();
  });

  bgAudio.addEventListener('pause', () => {
    if (activeTrack === 'bg') {
      isPlaying = false;
      emit();
    }
  });

  bgAudio.addEventListener('error', () => {
    trackErrors = { ...trackErrors, bg: true };
    if (activeTrack === 'bg') {
      isPlaying = false;
      resumeOnReturn = false;
      removeUnlockListeners();
    }
    emit();
  });

  usAudio.addEventListener('play', () => {
    if (pageHidden || !isPageVisible() || editorOpen || userPaused || activeTrack !== 'us') {
      usAudio?.pause();
      return;
    }
    if (bgAudio && !bgAudio.paused) {
      bgAudio.pause();
    }
    isPlaying = true;
    resumeOnReturn = true;
    autoplayBlocked = false;
    if (trackErrors.us) {
      trackErrors = { ...trackErrors, us: false };
    }
    removeUnlockListeners();
    emit();
  });

  usAudio.addEventListener('pause', () => {
    if (activeTrack === 'us') {
      isPlaying = false;
      emit();
    }
  });

  usAudio.addEventListener('error', () => {
    trackErrors = { ...trackErrors, us: true };
    if (activeTrack === 'us') {
      isPlaying = false;
      resumeOnReturn = false;
      removeUnlockListeners();
    }
    emit();
  });
}

function playTrack(track: AudioTrack): void {
  ensureInitialized();
  pageHidden = !isPageVisible();

  if (editorOpen || trackErrors[track]) return;
  if (pageHidden) {
    if (!userPaused) {
      resumeOnReturn = true;
    }
    pauseAllAudio();
    emit();
    return;
  }

  const target = getAudioElement(track);
  const other = getAudioElement(track === 'us' ? 'bg' : 'us');
  if (!target) return;

  // Pause the inactive song synchronously before starting the active one
  if (other && !other.paused) {
    other.pause();
  }

  target.muted = false;
  target.volume = AUDIO_VOLUME;

  if (!target.paused) {
    if (activeTrack === track) {
      isPlaying = true;
      resumeOnReturn = true;
      autoplayBlocked = false;
      removeUnlockListeners();
      emit();
    }
    return;
  }

  let playPromise: Promise<void> | undefined;
  try {
    playPromise = target.play();
  } catch {
    if (activeTrack === track && !editorOpen && !pageHidden && isPageVisible()) {
      isPlaying = false;
      autoplayBlocked = true;
      attachUnlockListeners();
      emit();
    }
    return;
  }

  if (playPromise !== undefined) {
    playPromise
      .then(() => {
        if (
          activeTrack !== track ||
          editorOpen ||
          userPaused ||
          pageHidden ||
          !isPageVisible()
        ) {
          target.pause();
          return;
        }
        isPlaying = true;
        resumeOnReturn = true;
        autoplayBlocked = false;
        removeUnlockListeners();
        emit();
      })
      .catch((err: unknown) => {
        if (activeTrack !== track || editorOpen) return;
        if (pageHidden || !isPageVisible()) {
          isPlaying = false;
          emit();
          return;
        }
        if (!target.paused) return;

        const isAbort =
          err instanceof DOMException && err.name === 'AbortError';
        isPlaying = false;
        if (!isAbort) {
          autoplayBlocked = true;
          attachUnlockListeners();
        }
        emit();
      });
  }
}

export const audioController = {
  getSnapshot(): AudioSnapshot {
    return {
      activeTrack,
      isPlaying,
      autoplayBlocked,
      trackErrors,
    };
  },

  subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },

  /** Attempt immediate autoplay of birthday-background.mp3 only when tab is visible. */
  initAutoplay(): void {
    ensureInitialized();
    if (hasAttemptedInitialAutoplay) return;
    hasAttemptedInitialAutoplay = true;

    prevTrack = activeTrack;
    if (editorOpen || userPaused || trackErrors[activeTrack]) return;

    if (!isPageVisible()) {
      pageHidden = true;
      resumeOnReturn = true;
      pauseAllAudio();
      emit();
      return;
    }

    resumeOnReturn = true;
    playTrack(activeTrack);
  },

  /** Switch tracks on navigation without ever resetting background music currentTime. */
  setScreen(screen: ScreenId): void {
    ensureInitialized();
    const nextTrack: AudioTrack = screen === 'us' ? 'us' : 'bg';
    activeTrack = nextTrack;

    if (editorOpen) {
      removeUnlockListeners();
      pauseAllAudio();
      emit();
      return;
    }

    const previous = prevTrack;
    const isSwitchingTracks = previous !== nextTrack;
    prevTrack = nextTrack;

    if (nextTrack === 'us') {
      // Pause background music while preserving its playback position
      if (bgAudio && !bgAudio.paused) bgAudio.pause();
      if (isSwitchingTracks && usAudio) {
        resetAudioTimeSafely(usAudio);
      }
      if (!userPaused && !trackErrors.us) {
        resumeOnReturn = true;
        playTrack('us');
      } else {
        isPlaying = Boolean(usAudio && !usAudio.paused);
        autoplayBlocked = false;
        emit();
      }
    } else {
      // Stop Lost in Love when returning to Screens 1-7
      if (usAudio && !usAudio.paused) usAudio.pause();
      if (previous === 'us' && usAudio) {
        resetAudioTimeSafely(usAudio);
      }
      // Keep or resume background music without resetting its currentTime
      if (!userPaused && !trackErrors.bg) {
        resumeOnReturn = true;
        playTrack('bg');
      } else {
        isPlaying = Boolean(bgAudio && !bgAudio.paused);
        autoplayBlocked = false;
        emit();
      }
    }
  },

  setEditorOpen(open: boolean): void {
    ensureInitialized();
    if (editorOpen === open) return;
    editorOpen = open;

    if (open) {
      removeUnlockListeners();
      pauseAllAudio();
      emit();
    } else if (!userPaused && !trackErrors[activeTrack]) {
      resumeOnReturn = true;
      if (isPageVisible()) {
        playTrack(activeTrack);
      }
    } else {
      emit();
    }
  },

  playActiveTrack(): void {
    ensureInitialized();
    if (trackErrors[activeTrack]) return;
    userPaused = false;
    resumeOnReturn = true;
    playTrack(activeTrack);
  },

  togglePlayback(): void {
    ensureInitialized();
    if (trackErrors[activeTrack]) return;
    const audio = getAudioElement(activeTrack);
    if (!audio) return;

    if (audio.paused) {
      userPaused = false;
      resumeOnReturn = true;
      playTrack(activeTrack);
    } else {
      userPaused = true;
      resumeOnReturn = false;
      autoplayBlocked = false;
      removeUnlockListeners();
      audio.pause();
      emit();
    }
  },

  /** Stop all playback and reset state when locking/signing out. */
  stopAndReset(): void {
    removeUnlockListeners();
    pauseAllAudio();
    if (bgAudio) resetAudioTimeSafely(bgAudio);
    if (usAudio) resetAudioTimeSafely(usAudio);
    activeTrack = 'bg';
    prevTrack = null;
    userPaused = false;
    editorOpen = false;
    resumeOnReturn = false;
    autoplayBlocked = false;
    hasAttemptedInitialAutoplay = false;
    emit();
  },
};
