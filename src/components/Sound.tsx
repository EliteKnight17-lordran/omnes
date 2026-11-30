import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { progressStore as defaultStore, type ProgressStore } from '../progress/progressStore';

export type SoundName = 'success' | 'tap';

/** Plays one named sound. Replaceable so tests can observe audio calls. */
export type AudioPlayer = (name: SoundName) => void;

const TONES: Record<SoundName, number> = { success: 660, tap: 440 };

/** Default player: a short, soft Web Audio tone. No external assets or requests. */
export const defaultAudioPlayer: AudioPlayer = (name) => {
  try {
    const Ctx: typeof AudioContext | undefined =
      typeof window === 'undefined'
        ? undefined
        : window.AudioContext ??
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = TONES[name];
    gain.gain.value = 0.08;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.15);
    osc.onended = () => void ctx.close();
  } catch {
    // Audio is optional; never break the game because of it.
  }
};

/** Plays a sound only when sound is on (Requirement 13.4). */
export function playSound(
  soundOn: boolean,
  name: SoundName,
  player: AudioPlayer = defaultAudioPlayer,
): void {
  if (!soundOn) return;
  player(name);
}

interface SoundContextValue {
  soundOn: boolean;
  toggleSound: () => void;
  /** Plays a sound; silent while sound is off. */
  play: (name: SoundName) => void;
}

const SoundContext = createContext<SoundContextValue>({
  soundOn: false,
  toggleSound: () => {},
  play: () => {},
});

export function useSound(): SoundContextValue {
  return useContext(SoundContext);
}

interface SoundProviderProps {
  children: ReactNode;
  store?: ProgressStore;
  player?: AudioPlayer;
}

/**
 * Holds the sound setting. Initial value comes from the Progress_Store, which
 * defaults to off on first run (Requirements 13.1, 13.5). Toggling persists it (13.3).
 */
export function SoundProvider({
  children,
  store = defaultStore,
  player = defaultAudioPlayer,
}: SoundProviderProps) {
  const [soundOn, setSoundOn] = useState<boolean>(() => store.load().soundOn);

  const toggleSound = useCallback(() => {
    const next = !soundOn;
    setSoundOn(store.setSoundOn(next).soundOn);
  }, [soundOn, store]);

  const play = useCallback(
    (name: SoundName) => playSound(soundOn, name, player),
    [soundOn, player],
  );

  const value = useMemo(() => ({ soundOn, toggleSound, play }), [soundOn, toggleSound, play]);
  return <SoundContext.Provider value={value}>{children}</SoundContext.Provider>;
}

/** Toggle button exposing its state through aria-pressed (Requirements 13.2, 12.2). */
export function SoundToggle() {
  const { soundOn, toggleSound } = useSound();
  return (
    <button
      type="button"
      className="btn-secondary"
      aria-pressed={soundOn}
      aria-label="Sound"
      onClick={toggleSound}
    >
      <span aria-hidden="true">{soundOn ? '🔊' : '🔇'}</span>
      <span aria-hidden="true">Sound</span>
    </button>
  );
}
