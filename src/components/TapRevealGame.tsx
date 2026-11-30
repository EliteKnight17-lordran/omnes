import { useEffect, useRef, useState } from 'react';
import type { RevealItem } from '../content/types';
import { isRevealComplete, revealNext, startReveal } from '../games/reveal';
import { useAnnounce } from './LiveRegion';
import { useSound } from './Sound';

export interface TapRevealGameProps {
  /** Text on the big tap button, e.g. "Tap to hear God speak". */
  prompt: string;
  /** Items shown one per tap, in order. */
  reveals: RevealItem[];
  /** Start with a dark play area that lights up on the first tap. */
  dark?: boolean;
  /** Shown and read aloud when every item is revealed. */
  doneMessage?: string;
  /** Called once when every item is revealed. */
  onComplete: (message: string) => void;
}

const DEFAULT_DONE_MESSAGE = 'And God saw that it was good!';

/** Read a short line aloud when sound is on. Fails silently where speech is unavailable. */
function speak(text: string) {
  try {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(new SpeechSynthesisUtterance(text));
  } catch {
    // Speech is a bonus; the text is always on screen.
  }
}

/**
 * Tap_Reveal Mini_Game: each tap reveals the next part of the scene
 * (for Creation, "Let there be light", then the sky, the land, and so on).
 * Works with tap, click, and Enter/Space because it is one real button.
 */
export function TapRevealGame({
  prompt,
  reveals,
  dark = false,
  doneMessage = DEFAULT_DONE_MESSAGE,
  onComplete,
}: TapRevealGameProps) {
  const announce = useAnnounce();
  const { play, soundOn } = useSound();
  const [state, setState] = useState(() => startReveal(reveals.length));
  const completedRef = useRef(false);

  const complete = isRevealComplete(state);
  const shown = reveals.slice(0, state.revealed);
  const isDark = dark && state.revealed === 0;

  useEffect(() => {
    if (complete && !completedRef.current) {
      completedRef.current = true;
      announce(doneMessage);
      play('success');
      if (soundOn) speak(doneMessage);
      onComplete(doneMessage);
    }
  }, [complete, announce, play, soundOn, onComplete, doneMessage]);

  const tap = () => {
    if (complete) return;
    const next = revealNext(state);
    const item = reveals[next.revealed - 1];
    setState(next);
    play('tap');
    if (!isRevealComplete(next)) announce(item.label);
    if (soundOn) speak(item.label);
  };

  return (
    <div className="flex flex-col gap-3" data-testid="reveal-game">
      <div
        className={`play-area flex min-h-40 flex-wrap items-center justify-center gap-4 rounded-3xl p-4 transition-colors duration-700 ${
          isDark ? 'bg-stone-900' : 'bg-sky-soft'
        }`}
        role="group"
        aria-label={isDark ? 'Darkness. Nothing has been made yet.' : 'What God has made so far'}
        data-testid="reveal-area"
      >
        {shown.map((item, i) => (
          <figure key={`${item.emoji}-${i}`} className="m-0 flex flex-col items-center gap-1" data-testid={`reveal-${i + 1}`}>
            <span aria-hidden="true" className="text-5xl">
              {item.emoji}
            </span>
            <figcaption className="text-base font-bold">{item.label}</figcaption>
          </figure>
        ))}
      </div>

      <button
        type="button"
        className="btn min-h-16 text-xl"
        data-testid="reveal-tap"
        disabled={complete}
        onClick={tap}
      >
        {complete ? 'All done!' : prompt}
      </button>

      <p className="min-h-8 text-center text-lg" data-testid="reveal-progress">
        {complete ? doneMessage : `${state.revealed} of ${state.total}`}
      </p>
    </div>
  );
}

export default TapRevealGame;
