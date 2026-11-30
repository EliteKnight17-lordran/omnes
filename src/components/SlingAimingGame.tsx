import { useCallback, useEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useAnnounce } from './LiveRegion';
import {
  isHit,
  isSlingComplete,
  recordThrow,
  shouldWidenTarget,
} from '../games/sling';
import type { ThrowResult } from '../games/sling';

export interface SlingAimingGameProps {
  /** Called once, when a throw lands in the target zone. */
  onComplete: (message?: string) => void;
}

const TARGET_CENTER = 0.5;
const TARGET_WIDTH = 0.16;
const WIDE_TARGET_WIDTH = 0.34;
/** Seconds for the aim indicator to travel from one end of the track to the other. */
const SWEEP_SECONDS = 1.4;

const MISS_MESSAGE = 'Nice try! Wait for the marker, then throw again.';
const HIT_MESSAGE = 'You did it! God helped David, and the giant fell down.';

/** Maps elapsed seconds to a 0..1 ping-pong position along the track. */
function aimAt(elapsedSeconds: number): number {
  const phase = (elapsedSeconds / SWEEP_SECONDS) % 2;
  return phase <= 1 ? phase : 2 - phase;
}

/**
 * Scene 4 "The Sling" (Requirements 6.1-6.6, 12.4). One input per throw: tap,
 * click, or Space/Enter. No attempt limit. Goliath falls gently, with no
 * violence, injury, or blood.
 */
export function SlingAimingGame({ onComplete }: SlingAimingGameProps) {
  const announce = useAnnounce();
  const reduced = useReducedMotion() ?? false;
  const [history, setHistory] = useState<ThrowResult[]>([]);
  const [aim, setAim] = useState(0);
  const [message, setMessage] = useState('');
  const aimRef = useRef(0);
  const historyRef = useRef<ThrowResult[]>([]);
  const completedRef = useRef(false);

  const complete = isSlingComplete(history);
  const widened = shouldWidenTarget(history);
  const targetWidth = widened ? WIDE_TARGET_WIDTH : TARGET_WIDTH;

  // Move the aim indicator until the scene is complete.
  useEffect(() => {
    if (complete) return;
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const next = aimAt((now - start) / 1000);
      aimRef.current = next;
      setAim(next);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [complete]);

  const throwStone = useCallback(() => {
    if (completedRef.current) return;
    const prev = historyRef.current;
    const width = shouldWidenTarget(prev) ? WIDE_TARGET_WIDTH : TARGET_WIDTH;
    const hit = isHit(aimRef.current, TARGET_CENTER, width);
    const next = recordThrow(prev, hit);
    historyRef.current = next;
    setHistory(next);
    if (hit) {
      completedRef.current = true;
      setMessage(HIT_MESSAGE);
      announce(HIT_MESSAGE);
      onComplete(HIT_MESSAGE);
    } else {
      const text = shouldWidenTarget(next)
        ? 'Good try! The target got bigger to help you.'
        : MISS_MESSAGE;
      setMessage(text);
      announce(text);
    }
  }, [announce, onComplete]);

  // Space on the play area itself (buttons already handle Space/Enter natively).
  const onAreaKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget && (e.key === ' ' || e.code === 'Space')) {
      e.preventDefault();
      throwStone();
    }
  };

  const left = (TARGET_CENTER - targetWidth / 2) * 100;

  return (
    <div
      className="play-area card flex flex-col items-center gap-4 p-4"
      data-testid="sling-game"
      tabIndex={-1}
      onKeyDown={onAreaKeyDown}
    >
      <div className="flex w-full items-end justify-between px-2" aria-hidden="true">
        <span className="text-5xl">🐑</span>
        <motion.span
          className="inline-block text-6xl"
          data-testid="goliath"
          data-fallen={complete ? 'true' : 'false'}
          animate={
            complete
              ? reduced
                ? { opacity: 0.6 }
                : { rotate: 90, y: 16, opacity: 0.85 }
              : { rotate: 0, y: 0, opacity: 1 }
          }
          transition={reduced ? { duration: 0.01 } : { duration: 0.9, ease: 'easeOut' }}
        >
          🧍
        </motion.span>
        {complete && <span className="text-4xl">⭐</span>}
      </div>

      <div
        className="relative h-12 w-full rounded-full bg-sky-soft"
        role="img"
        aria-label={
          complete
            ? 'The stone hit the target.'
            : 'Aim track. A moving marker slides across a green target zone.'
        }
        data-testid="aim-track"
      >
        <div
          className="absolute top-0 h-full rounded-full border-2 border-dashed border-green-800 bg-meadow"
          style={{ left: `${left}%`, width: `${targetWidth * 100}%` }}
          data-testid="target-zone"
          data-widened={widened ? 'true' : 'false'}
        />
        <div
          className="absolute top-0 flex h-full w-8 -translate-x-1/2 items-center justify-center text-2xl"
          style={{ left: `${aim * 100}%` }}
          data-testid="aim-indicator"
        >
          🎯
        </div>
      </div>

      <button
        type="button"
        className="btn"
        onClick={throwStone}
        disabled={complete}
        aria-label="Throw the stone"
      >
        🪨 Throw!
      </button>
      <p className="text-center">Tap, click, or press Space to throw.</p>

      <p className="min-h-[2.5rem] text-center font-bold" data-testid="sling-message">
        {message}
      </p>
    </div>
  );
}

export default SlingAimingGame;
