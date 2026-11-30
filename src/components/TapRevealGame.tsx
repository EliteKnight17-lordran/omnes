import { useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Icon } from '../icons/Icon';
import { loadVoiceOn } from '../kids/voice';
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
 * Reveal Mini_Game. A dark scene starts as a black screen with white words:
 * tap it and light bursts out. Then swipe the screen to reveal each new thing
 * God made, one big card at a time. The button below does the same for
 * keyboard and switch users (Enter/Space).
 */
export function TapRevealGame({
  prompt,
  reveals,
  dark = false,
  doneMessage = DEFAULT_DONE_MESSAGE,
  onComplete,
}: TapRevealGameProps) {
  const announce = useAnnounce();
  const { play } = useSound();
  const reduced = useReducedMotion() ?? false;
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
      if (loadVoiceOn()) speak(doneMessage);
      onComplete(doneMessage);
    }
  }, [complete, announce, play, onComplete, doneMessage]);

  const tap = () => {
    if (complete) return;
    const next = revealNext(state);
    const item = reveals[next.revealed - 1];
    setState(next);
    setHint(false);
    play(state.revealed === 0 && dark ? 'sparkle' : 'whoosh');
    if (!isRevealComplete(next)) announce(item.label);
    if (loadVoiceOn()) speak(item.label);
  };

  // Gestures: in the dark, a tap brings light. After that, swipe the screen to
  // reveal each new thing. A tap without a swipe shows a "Swipe!" hint.
  const start = useRef<{ x: number; y: number } | null>(null);
  const [hint, setHint] = useState(false);
  const [swipeDir, setSwipeDir] = useState(1);
  const onDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    start.current = { x: e.clientX, y: e.clientY };
  };
  const onUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const s0 = start.current;
    start.current = null;
    if (!s0 || complete) return;
    const dx = e.clientX - s0.x;
    const dy = e.clientY - s0.y;
    const swiped = Math.hypot(dx, dy) > 40;
    if (isDark || swiped) {
      setSwipeDir(Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 1 : -1) : 1);
      tap();
    } else {
      setHint(true);
      play('pop');
    }
  };

  const current = shown[shown.length - 1];
  const earlier = shown.slice(0, -1);

  return (
    <div className="flex flex-col gap-3" data-testid="reveal-game">
      <div
        className={`play-area relative flex h-80 touch-none select-none flex-col items-center justify-center overflow-hidden rounded-3xl p-4 transition-colors duration-700 ${
          isDark ? 'bg-black text-white' : 'scroll-card'
        }`}
        role="group"
        aria-label={isDark ? 'Darkness. Nothing has been made yet.' : 'What God has made so far'}
        data-testid="reveal-area"
        onPointerDown={onDown}
        onPointerUp={onUp}
        onPointerCancel={() => (start.current = null)}
      >
        {isDark && (
          <motion.p
            className="m-0 max-w-[16rem] text-center text-2xl font-black text-white"
            animate={reduced ? undefined : { opacity: [0.55, 1, 0.55] }}
            transition={{ repeat: Infinity, duration: 2.2 }}
          >
            {prompt}
          </motion.p>
        )}

        {/* Light bursting out of the dark on the first tap */}
        {dark && state.revealed === 1 && !reduced && (
          <motion.span
            key="flash"
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white"
            initial={{ scale: 0, opacity: 1 }}
            animate={{ scale: 12, opacity: 0 }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
          />
        )}

        {earlier.length > 0 && (
          <div className="absolute left-3 right-3 top-3 flex flex-wrap justify-center gap-2" aria-hidden="true">
            {earlier.map((item, i) => (
              <span key={i} className="rounded-full border-2 border-ink bg-parchment px-2 py-0.5 text-lg font-bold">
                {item.emoji} {item.label}
              </span>
            ))}
          </div>
        )}

        <AnimatePresence mode="popLayout" initial={false}>
          {current && (
            <motion.figure
              key={state.revealed}
              className="m-0 flex flex-col items-center gap-2"
              data-testid={`reveal-${state.revealed}`}
              initial={reduced ? { opacity: 0 } : { x: swipeDir * 220, rotate: swipeDir * 18, scale: 0.6, opacity: 0 }}
              animate={{ x: 0, rotate: 0, scale: 1, opacity: 1 }}
              exit={reduced ? { opacity: 0 } : { x: -swipeDir * 220, rotate: -swipeDir * 18, opacity: 0, scale: 0.6 }}
              transition={{ type: 'spring', stiffness: 260, damping: 20 }}
            >
              <span aria-hidden="true" className="text-8xl leading-none drop-shadow">
                {current.emoji}
              </span>
              <figcaption className="text-3xl font-black">{current.label}</figcaption>
            </motion.figure>
          )}
        </AnimatePresence>
        {/* Keep earlier items findable by tests and screen readers */}
        {earlier.map((item, i) => (
          <span key={`sr-${i}`} className="sr-only" data-testid={`reveal-${i + 1}`}>
            {item.label}
          </span>
        ))}

        {!isDark && !complete && (
          <motion.p
            aria-hidden="true"
            className="absolute bottom-3 m-0 flex items-center gap-2 text-xl font-black text-brand-700"
            animate={reduced ? undefined : hint ? { x: [0, -24, 24, -12, 0] } : { x: [0, -14, 0] }}
            transition={hint ? { duration: 0.5 } : { repeat: Infinity, duration: 1.4 }}
          >
            <Icon name="back" size={26} /> Swipe!
          </motion.p>
        )}
      </div>

      <button
        type="button"
        className="btn-secondary min-h-14 text-lg"
        data-testid="reveal-tap"
        disabled={complete}
        onClick={tap}
      >
        {complete ? 'All done!' : isDark ? prompt : 'Show the next one'}
      </button>

      <p className="min-h-8 text-center text-lg" data-testid="reveal-progress">
        {complete ? doneMessage : `${state.revealed} of ${state.total}`}
      </p>
    </div>
  );
}

export default TapRevealGame;
