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

let activeTrack: AudioTrack = 'bg';
let prevTrack: AudioTrack | null = null;
let userPaused = false;
let editorOpen = false;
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
  if (userPaused || editorOpen) return;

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

  bgAudio = createPersistentAudio(BACKGROUND_SONG_SRC);
  usAudio = createPersistentAudio(US_SONG_SRC);

  bgAudio.addEventListener('play', () => {
    if (usAudio && !usAudio.paused) {
      usAudio.pause();
    }
    if (activeTrack === 'bg') {
      isPlaying = true;
      autoplayBlocked = false;
      if (trackErrors.bg) {
        trackErrors = { ...trackErrors, bg: false };
      }
      removeUnlockListeners();
      emit();
    }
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
      removeUnlockListeners();
    }
    emit();
  });

  usAudio.addEventListener('play', () => {
    if (bgAudio && !bgAudio.paused) {
      bgAudio.pause();
    }
    if (activeTrack === 'us') {
      isPlaying = true;
      autoplayBlocked = false;
      if (trackErrors.us) {
        trackErrors = { ...trackErrors, us: false };
      }
      removeUnlockListeners();
      emit();
    }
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
      removeUnlockListeners();
    }
    emit();
  });
}

function playTrack(track: AudioTrack): void {
  ensureInitialized();
  if (editorOpen || trackErrors[track]) return;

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
    if (activeTrack === track && !editorOpen) {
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
        if (activeTrack !== track || editorOpen) {
          target.pause();
          return;
        }
        isPlaying = true;
        autoplayBlocked = false;
        removeUnlockListeners();
        emit();
      })
      .catch((err: unknown) => {
        if (activeTrack !== track || editorOpen) return;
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

  /** Attempt immediate autoplay of birthday-background.mp3 on initial page load. */
  initAutoplay(): void {
    ensureInitialized();
    if (hasAttemptedInitialAutoplay) return;
    hasAttemptedInitialAutoplay = true;

    prevTrack = activeTrack;
    if (!editorOpen && !userPaused && !trackErrors[activeTrack]) {
      playTrack(activeTrack);
    }
  },

  /** Switch tracks on navigation without ever resetting background music currentTime. */
  setScreen(screen: ScreenId): void {
    ensureInitialized();
    const nextTrack: AudioTrack = screen === 'us' ? 'us' : 'bg';
    activeTrack = nextTrack;

    if (editorOpen) {
      if (bgAudio && !bgAudio.paused) bgAudio.pause();
      if (usAudio && !usAudio.paused) usAudio.pause();
      isPlaying = false;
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
        playTrack('us');
      } else {
        isPlaying = Boolean(usAudio && !usAudio.paused);
        autoplayBlocked = false;
        emit();
      }
    } else {
      // Stop Lost in Love when returning to Screens 1-6
      if (usAudio && !usAudio.paused) usAudio.pause();
      if (previous === 'us' && usAudio) {
        resetAudioTimeSafely(usAudio);
      }
      // Keep or resume background music without resetting its currentTime
      if (!userPaused && !trackErrors.bg) {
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
      if (bgAudio && !bgAudio.paused) bgAudio.pause();
      if (usAudio && !usAudio.paused) usAudio.pause();
      isPlaying = false;
      emit();
    } else if (!userPaused && !trackErrors[activeTrack]) {
      playTrack(activeTrack);
    } else {
      emit();
    }
  },

  playActiveTrack(): void {
    ensureInitialized();
    if (trackErrors[activeTrack]) return;
    userPaused = false;
    playTrack(activeTrack);
  },

  togglePlayback(): void {
    ensureInitialized();
    if (trackErrors[activeTrack]) return;
    const audio = getAudioElement(activeTrack);
    if (!audio) return;

    if (audio.paused) {
      userPaused = false;
      playTrack(activeTrack);
    } else {
      userPaused = true;
      autoplayBlocked = false;
      removeUnlockListeners();
      audio.pause();
      emit();
    }
  },
};
