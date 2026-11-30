import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { progressStore as defaultStore, type ProgressStore } from '../progress/progressStore';

export type SoundName = 'success' | 'tap' | 'pop' | 'sparkle' | 'whoosh' | 'oops';

/** Plays one named sound. Replaceable so tests can observe audio calls. */
export type AudioPlayer = (name: SoundName) => void;

/** Each sound is a few short notes: [frequency Hz, start s, length s, wave, end frequency]. */
type Note = [number, number, number, OscillatorType, number?];
const SOUNDS: Record<SoundName, Note[]> = {
  // A happy rising chime (C E G C).
  success: [
    [523, 0, 0.14, 'triangle'],
    [659, 0.09, 0.14, 'triangle'],
    [784, 0.18, 0.14, 'triangle'],
    [1047, 0.27, 0.3, 'triangle'],
  ],
  // A soft wooden tap.
  tap: [[440, 0, 0.09, 'sine', 330]],
  // A bubbly pop.
  pop: [[300, 0, 0.12, 'sine', 900]],
  // Twinkle twinkle: two high bells.
  sparkle: [
    [1568, 0, 0.12, 'sine'],
    [2093, 0.07, 0.2, 'sine'],
  ],
  // A swoosh for throws and page turns.
  whoosh: [[900, 0, 0.28, 'sawtooth', 120]],
  // A gentle "hmm?" for a wrong try: never harsh.
  oops: [
    [392, 0, 0.12, 'triangle'],
    [330, 0.1, 0.18, 'triangle'],
  ],
};

let shared: AudioContext | null = null;

/** Default player: short Web Audio tones made on the device. No sound files, no requests. */
export const defaultAudioPlayer: AudioPlayer = (name) => {
  try {
    const Ctx: typeof AudioContext | undefined =
      typeof window === 'undefined'
        ? undefined
        : window.AudioContext ??
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    shared ??= new Ctx();
    const ctx = shared;
    if (ctx.state === 'suspended') void ctx.resume();
    const now = ctx.currentTime;
    for (const [freq, start, len, wave, end] of SOUNDS[name]) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = wave;
      osc.frequency.setValueAtTime(freq, now + start);
      if (end) osc.frequency.exponentialRampToValueAtTime(end, now + start + len);
      const peak = wave === 'sawtooth' ? 0.03 : 0.09;
      gain.gain.setValueAtTime(0.0001, now + start);
      gain.gain.exponentialRampToValueAtTime(peak, now + start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + start + len);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + start);
      osc.stop(now + start + len + 0.02);
    }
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
