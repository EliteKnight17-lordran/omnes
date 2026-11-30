import { useCallback, useEffect, useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent as ReactPointerEvent } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useAnnounce } from './LiveRegion';
import { useSound } from './Sound';
import {
  AIM_HALF_WIDTH,
  TARGET_ANGLE,
  WIDE_AIM_HALF_WIDTH,
  addSpin,
  angleOf,
  isAimOnTarget,
  isSlingComplete,
  recordThrow,
  shouldWidenTarget,
  spinPower,
} from '../games/sling';
import type { ThrowResult } from '../games/sling';

export interface SlingAimingGameProps {
  /** Called once, when a throw reaches Goliath. */
  onComplete: (message?: string) => void;
}

/** Radius of the sling's circle around David, in pixels. */
const RADIUS = 64;
/** Auto-spin speed for the button and keyboard (radians per second): one turn in 1.6 s. */
const AUTO_SPIN_SPEED = (2 * Math.PI) / 1.6;

const HIT_MESSAGE = 'You did it! God helped David, and the giant fell down.';
const MISS_MESSAGE = 'Nice try! Let go when the stone is at the top, near Goliath.';
const WIDE_MESSAGE = 'Good try! The golden zone got bigger to help you.';
const WEAK_MESSAGE = 'Spin the sling all the way around first, then let go!';

type Mode = 'idle' | 'finger' | 'auto';
interface Flight {
  angle: number;
  hit: boolean;
  key: number;
}

/** Point on the sling circle for an angle, relative to David's hand. */
function onCircle(angle: number, r = RADIUS) {
  return { x: Math.cos(angle) * r, y: Math.sin(angle) * r };
}

/** SVG path for the golden "let go here" wedge at the top of the circle. */
function wedgePath(half: number, r: number) {
  const a = onCircle(TARGET_ANGLE - half, r);
  const b = onCircle(TARGET_ANGLE + half, r);
  return `M0 0 L${a.x} ${a.y} A${r} ${r} 0 0 1 ${b.x} ${b.y} Z`;
}

/**
 * "The Sling": spin David's sling with a finger (circle around him), then let go
 * when the stone is at the top. The button or Space does the same for keyboard
 * and switch users: first press spins, second press lets go. No attempt limit;
 * after 3 misses the golden zone widens. Goliath falls gently, with no injury.
 */
export function SlingAimingGame({ onComplete }: SlingAimingGameProps) {
  const announce = useAnnounce();
  const { play } = useSound();
  const reduced = useReducedMotion() ?? false;
  const [history, setHistory] = useState<ThrowResult[]>([]);
  const [angle, setAngle] = useState(Math.PI / 2); // stone hangs below David
  const [spun, setSpun] = useState(0);
  const [mode, setMode] = useState<Mode>('idle');
  const [flight, setFlight] = useState<Flight | null>(null);
  const [message, setMessage] = useState('');

  const areaRef = useRef<HTMLDivElement | null>(null);
  const handRef = useRef<HTMLDivElement | null>(null);
  const angleRef = useRef(angle);
  const spunRef = useRef(0);
  const historyRef = useRef<ThrowResult[]>([]);
  const completedRef = useRef(false);

  const complete = isSlingComplete(history);
  const widened = shouldWidenTarget(history);
  const half = widened ? WIDE_AIM_HALF_WIDTH : AIM_HALF_WIDTH;
  const power = spinPower(spun);
  const onTarget = isAimOnTarget(angle, widened);

  const setAim = (a: number) => {
    angleRef.current = a;
    setAngle(a);
  };
  const setSpin = (s: number) => {
    spunRef.current = s;
    setSpun(s);
  };

  // Button/keyboard mode: the sling spins by itself until the child lets go.
  useEffect(() => {
    if (mode !== 'auto') return;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const step = ((now - last) / 1000) * AUTO_SPIN_SPEED;
      last = now;
      const next = angleRef.current + step;
      setSpin(spunRef.current + step);
      setAim(Math.atan2(Math.sin(next), Math.cos(next)));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [mode]);

  const release = useCallback(() => {
    if (completedRef.current) return;
    setMode('idle');
    if (spinPower(spunRef.current) < 1) {
      setSpin(0);
      setMessage(WEAK_MESSAGE);
      announce(WEAK_MESSAGE);
      return;
    }
    const prev = historyRef.current;
    const hit = isAimOnTarget(angleRef.current, shouldWidenTarget(prev));
    const next = recordThrow(prev, hit);
    historyRef.current = next;
    setHistory(next);
    setFlight({ angle: angleRef.current, hit, key: next.length });
    setSpin(0);
    play(hit ? 'success' : 'tap');
    if (hit) {
      completedRef.current = true;
      setMessage(HIT_MESSAGE);
      announce(HIT_MESSAGE);
      onComplete(HIT_MESSAGE);
    } else {
      const text = shouldWidenTarget(next) ? WIDE_MESSAGE : MISS_MESSAGE;
      setMessage(text);
      announce(text);
      setAim(Math.PI / 2);
    }
  }, [announce, onComplete, play]);

  /** Button and Space: first press starts spinning, the next press lets go. */
  const pressButton = useCallback(() => {
    if (completedRef.current) return;
    if (mode === 'auto') {
      release();
    } else {
      setSpin(0);
      setFlight(null);
      setMessage('');
      setMode('auto');
    }
  }, [mode, release]);

  function fingerAngle(e: ReactPointerEvent<HTMLDivElement>): number | null {
    const hand = handRef.current;
    if (!hand) return null;
    const r = hand.getBoundingClientRect();
    return angleOf(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
  }

  function onPointerDown(e: ReactPointerEvent<HTMLDivElement>) {
    if (completedRef.current || (e.pointerType === 'mouse' && e.button !== 0)) return;
    if ((e.target as HTMLElement).closest('button')) return; // the button handles itself
    const a = fingerAngle(e);
    if (a === null) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    setFlight(null);
    setMessage('');
    setSpin(0);
    setAim(a);
    setMode('finger');
  }

  function onPointerMove(e: ReactPointerEvent<HTMLDivElement>) {
    if (mode !== 'finger') return;
    const a = fingerAngle(e);
    if (a === null) return;
    setSpin(addSpin(spunRef.current, angleRef.current, a));
    setAim(a);
  }

  function onPointerUp(e: ReactPointerEvent<HTMLDivElement>) {
    if (mode !== 'finger') return;
    e.currentTarget.releasePointerCapture?.(e.pointerId);
    release();
  }

  const onAreaKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget && (e.key === ' ' || e.code === 'Space' || e.key === 'Enter')) {
      e.preventDefault();
      pressButton();
    }
  };

  const stone = onCircle(angle);
  const spinning = mode !== 'idle';
  const flyTo = flight ? onCircle(flight.angle, flight.hit ? 200 : 260) : null;

  return (
    <div className="flex flex-col gap-3">
      <div
        ref={areaRef}
        className="play-area scroll-card relative flex h-[26rem] flex-col items-center justify-between overflow-hidden p-4"
        data-testid="sling-game"
        data-on-target={onTarget ? 'true' : 'false'}
        data-spinning={spinning ? 'true' : 'false'}
        tabIndex={-1}
        onKeyDown={onAreaKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => setMode('idle')}
        role="group"
        aria-label={
          complete
            ? 'Goliath has fallen down.'
            : 'Sling field. Circle your finger around David to spin the sling, then let go when the stone is at the top.'
        }
      >
        {/* Goliath, far away at the top */}
        <motion.div
          aria-hidden="true"
          className="flex flex-col items-center"
          data-testid="goliath"
          data-fallen={complete ? 'true' : 'false'}
          animate={
            complete
              ? reduced
                ? { opacity: 0.6 }
                : { rotate: 90, y: 20, opacity: 0.85 }
              : { rotate: 0, y: 0, opacity: 1 }
          }
          transition={reduced ? { duration: 0.01 } : { duration: 0.9, ease: 'easeOut', delay: 0.3 }}
        >
          <span className="text-8xl leading-none">🧍‍♂️</span>
          <span className="text-sm font-bold">Goliath</span>
        </motion.div>
        {complete && (
          <span aria-hidden="true" className="absolute right-6 top-6 text-4xl">
            ⭐
          </span>
        )}

        {/* David with his sling */}
        <div className="relative mb-6 flex flex-col items-center" aria-hidden="true">
          <div ref={handRef} className="relative h-4 w-4">
            <svg
              className="pointer-events-none absolute left-1/2 top-1/2 overflow-visible"
              width="1"
              height="1"
            >
              <circle r={RADIUS} fill="none" stroke="currentColor" strokeOpacity="0.25" strokeDasharray="4 6" />
              {!complete && <path d={wedgePath(half, RADIUS + 14)} className="fill-gold" fillOpacity="0.45" />}
              {!flight && (
                <line x1="0" y1="0" x2={stone.x} y2={stone.y} stroke="#7c4a1e" strokeWidth="3" strokeLinecap="round" />
              )}
            </svg>
            {!flight && (
              <span
                className="absolute text-3xl leading-none"
                data-testid="sling-stone"
                style={{ left: stone.x, top: stone.y, transform: 'translate(-30%, -40%)' }}
              >
                🪨
              </span>
            )}
            {flight && flyTo && (
              <motion.span
                key={flight.key}
                className="absolute text-3xl leading-none"
                initial={{ x: onCircle(flight.angle).x, y: onCircle(flight.angle).y, opacity: 1 }}
                animate={{ x: flyTo.x, y: flyTo.y, opacity: flight.hit ? 1 : 0 }}
                transition={reduced ? { duration: 0.01 } : { duration: 0.45, ease: 'easeOut' }}
                style={{ transform: 'translate(-30%, -40%)' }}
              >
                🪨
              </motion.span>
            )}
          </div>
          <span className="mt-16 text-5xl leading-none">🧒🏽</span>
          <span className="text-sm font-bold">David</span>
        </div>

        {/* Power meter */}
        <div className="absolute bottom-3 left-4 right-4" aria-hidden="true">
          <div className="h-3 w-full overflow-hidden rounded-full bg-parchment-dark">
            <div className="h-full rounded-full bg-gold transition-[width] duration-75" style={{ width: `${power * 100}%` }} />
          </div>
        </div>
      </div>

      <button
        type="button"
        className="btn min-h-14 text-xl"
        onClick={pressButton}
        disabled={complete}
        aria-label={mode === 'auto' ? 'Throw the stone' : 'Spin the sling'}
      >
        {complete ? 'Goliath fell!' : mode === 'auto' ? '🪨 Let go!' : '🌀 Spin the sling'}
      </button>
      <p className="m-0 text-center">
        Circle your finger around David to spin. Let go when the stone is in the golden zone.
      </p>

      <p className="min-h-[2.5rem] text-center font-bold" data-testid="sling-message">
        {message}
      </p>
    </div>
  );
}

export default SlingAimingGame;
