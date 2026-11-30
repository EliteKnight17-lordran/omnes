import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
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

/**
 * Gentle background music made on the device: a slow, quiet music-box tune in
 * C major (pentatonic), looping. Returns a function that stops it.
 */
const TUNE = [523, 659, 784, 659, 587, 659, 523, 440, 392, 440, 523, 587, 659, 587, 523, 0];
export function startMusic(): () => void {
  let ctx: AudioContext | null = null;
  try {
    const Ctx: typeof AudioContext | undefined =
      typeof window === 'undefined'
        ? undefined
        : window.AudioContext ??
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return () => {};
    ctx = new Ctx();
  } catch {
    return () => {};
  }
  const c = ctx;
  let step = 0;
  const beat = () => {
    try {
      if (c.state === 'suspended') void c.resume();
      const f = TUNE[step++ % TUNE.length];
      if (!f) return;
      const now = c.currentTime;
      for (const [freq, vol] of [
        [f, 0.035],
        [f / 2, 0.02],
      ] as const) {
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(vol, now + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);
        osc.connect(gain);
        gain.connect(c.destination);
        osc.start(now);
        osc.stop(now + 0.95);
      }
    } catch {
      // Music is a bonus.
    }
  };
  const id = window.setInterval(beat, 520);
  return () => {
    window.clearInterval(id);
    void c.close().catch(() => {});
  };
}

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

  // A soft click on every button press, and gentle background music, while sound is on.
  useEffect(() => {
    if (!soundOn) return;
    const onPress = (e: PointerEvent) => {
      if ((e.target as Element | null)?.closest?.('button, a[href], [role="button"]')) player('tap');
    };
    document.addEventListener('pointerdown', onPress);
    const stop = startMusic();
    return () => {
      document.removeEventListener('pointerdown', onPress);
      stop();
    };
  }, [soundOn, player]);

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
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 9.5h3.5l4-3.5v12l-4-3.5H4z" />
        {soundOn ? <path d="M15 9c1.5 1.5 1.5 4.5 0 6M17.5 6.5c3 3 3 8 0 11" /> : <path d="M16 9l5 6M21 9l-5 6" />}
      </svg>
      <span aria-hidden="true">{soundOn ? 'Sound on' : 'Sound'}</span>
    </button>
  );
}
