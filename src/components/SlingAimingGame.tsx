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
  isPerfectRelease,
  spinTurns,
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

/** Each whole turn adds speed, up to this many turns (a hammer-throw wind-up). */
const MAX_TURN_BOOST = 3;
/** Ghost stones drawn behind the spinning stone, for a motion trail. */
const TRAIL = 5;

const HIT_MESSAGE = 'You did it! God helped David, and the giant fell down.';
const PERFECT_MESSAGE = 'PERFECT throw! You did it! God helped David, and the giant fell down.';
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
  const [perfect, setPerfect] = useState(false);
  const [dir, setDir] = useState(1);

  const areaRef = useRef<HTMLDivElement | null>(null);
  const handRef = useRef<HTMLDivElement | null>(null);
  const angleRef = useRef(angle);
  const spunRef = useRef(0);
  const historyRef = useRef<ThrowResult[]>([]);
  const completedRef = useRef(false);
  const turnRef = useRef(0);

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
    // A whoosh on every new turn, so the wind-up can be heard getting faster.
    const turns = spinTurns(s);
    if (turns > turnRef.current) play('whoosh');
    turnRef.current = turns;
  };
  const turns = spinTurns(spun);

  // Button/keyboard mode: the sling spins by itself until the child lets go.
  useEffect(() => {
    if (mode !== 'auto') return;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const boost = 1 + 0.25 * Math.min(spinTurns(spunRef.current), MAX_TURN_BOOST);
      const step = ((now - last) / 1000) * AUTO_SPIN_SPEED * boost;
      last = now;
      const next = angleRef.current + step;
      setSpin(spunRef.current + step);
      setAim(Math.atan2(Math.sin(next), Math.cos(next)));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
    const isPerfect = hit && isPerfectRelease(angleRef.current);
    setPerfect(isPerfect);
    const next = recordThrow(prev, hit);
    historyRef.current = next;
    setHistory(next);
    setFlight({ angle: angleRef.current, hit, key: next.length });
    setSpin(0);
    play(hit ? 'success' : 'tap');
    if (hit) {
      completedRef.current = true;
      const text = isPerfect ? PERFECT_MESSAGE : HIT_MESSAGE;
      setMessage(text);
      announce(text);
      if (isPerfect) play('sparkle');
      onComplete(text);
    } else {
      const text = shouldWidenTarget(next) ? WIDE_MESSAGE : MISS_MESSAGE;
      setMessage(text);
      announce(text);
      play('oops');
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
      setDir(1);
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
    const d = a - angleRef.current;
    const wrapped = Math.atan2(Math.sin(d), Math.cos(d));
    if (Math.abs(wrapped) > 0.02) setDir(wrapped > 0 ? 1 : -1);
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
      <motion.div
        ref={areaRef}
        animate={complete && !reduced ? { x: [0, -10, 9, -6, 4, 0] } : { x: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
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
          <motion.div
            animate={complete || reduced ? { x: 0 } : { x: [-14, 14, -14] }}
            transition={complete || reduced ? { duration: 0.2 } : { duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
          >
            <GoliathArt />
          </motion.div>
          <span className="text-sm font-bold">Goliath</span>
        </motion.div>
        {complete && !reduced && <HitBurst />}
        {complete && (
          <motion.span
            aria-hidden="true"
            data-testid="sling-banner"
            className="absolute left-1/2 top-1/3 -translate-x-1/2 rounded-2xl border-[3px] border-ink bg-brand-300 px-4 py-2 text-3xl font-black text-ink shadow-[4px_4px_0_#2a2119]"
            initial={reduced ? undefined : { scale: 0, rotate: -12 }}
            animate={{ scale: 1, rotate: -4 }}
            transition={{ type: 'spring', stiffness: 380, damping: 14, delay: 0.35 }}
          >
            {perfect ? 'PERFECT!' : 'HIT!'}
          </motion.span>
        )}
        {spinning && turns > 0 && (
          <motion.span
            key={turns}
            aria-hidden="true"
            className="absolute right-4 top-4 rounded-full border-[3px] border-ink bg-parchment px-3 py-1 text-xl font-black"
            initial={reduced ? undefined : { scale: 1.8 }}
            animate={{ scale: 1 }}
          >
            x{Math.min(turns, MAX_TURN_BOOST + 1)}
          </motion.span>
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
            {!flight &&
              spinning &&
              !reduced &&
              Array.from({ length: TRAIL }, (_, k) => {
                const g = onCircle(angle - dir * (k + 1) * (0.16 + 0.05 * Math.min(turns, MAX_TURN_BOOST)));
                return (
                  <span
                    key={k}
                    className="absolute"
                    style={{ left: g.x, top: g.y, transform: 'translate(-50%, -50%)', opacity: 0.45 - k * 0.08 }}
                  >
                    <StoneArt size={20 - k * 2} />
                  </span>
                );
              })}
            {!flight && (
              <span
                className="absolute"
                data-testid="sling-stone"
                style={{ left: stone.x, top: stone.y, transform: 'translate(-50%, -50%)' }}
              >
                <StoneArt size={24} glow={spinning && onTarget} />
              </span>
            )}
            {flight && flyTo && (
              <motion.span
                key={flight.key}
                className="absolute"
                initial={{ x: onCircle(flight.angle).x, y: onCircle(flight.angle).y, opacity: 1 }}
                animate={{ x: flyTo.x, y: flyTo.y, opacity: flight.hit ? 1 : 0 }}
                transition={reduced ? { duration: 0.01 } : { duration: 0.45, ease: 'easeOut' }}
                style={{ transform: 'translate(-50%, -50%)' }}
              >
                <StoneArt size={24} />
              </motion.span>
            )}
          </div>
          <span className="mt-14 block">
            <DavidArt />
          </span>
          <span className="text-sm font-bold">David</span>
        </div>

        {/* Power meter */}
        <div className="absolute bottom-3 left-4 right-4" aria-hidden="true">
          <div className="h-3 w-full overflow-hidden rounded-full bg-parchment-dark">
            <div className="h-full rounded-full bg-gold transition-[width] duration-75" style={{ width: `${power * 100}%` }} />
          </div>
          <p className="m-0 mt-1 text-center text-lg font-black">
            {!spinning ? 'Spin to power up' : power < 1 ? 'Keep spinning…' : turns >= MAX_TURN_BOOST ? 'MAX POWER! Let go at the top!' : 'Faster! Let go at the top!'}
          </p>
        </div>
      </motion.div>

      <button
        type="button"
        className="btn min-h-14 text-xl"
        onClick={pressButton}
        disabled={complete}
        aria-label={mode === 'auto' ? 'Throw the stone' : 'Spin the sling'}
      >
        {complete ? 'Goliath fell!' : mode === 'auto' ? 'Let go!' : 'Spin the sling'}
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

/** A smooth river stone. Glows gold while it is in the "let go" zone. */
function StoneArt({ size, glow = false }: { size: number; glow?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" style={glow ? { filter: 'drop-shadow(0 0 6px #e0a83a)' } : undefined}>
      <defs>
        <radialGradient id="stoneShade" cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#d9d2c5" />
          <stop offset="60%" stopColor="#9a9081" />
          <stop offset="100%" stopColor="#5e564b" />
        </radialGradient>
      </defs>
      <ellipse cx="12" cy="12" rx="10" ry="8.5" fill="url(#stoneShade)" stroke="#2a2119" strokeWidth="1.5" />
      <ellipse cx="9" cy="8.5" rx="3" ry="1.6" fill="#fff" opacity="0.5" />
    </svg>
  );
}

/** The giant, drawn simply: helmet, beard, spear. No weapons pointed at the child. */
function GoliathArt() {
  return (
    <svg width="96" height="120" viewBox="0 0 96 120" aria-hidden="true">
      <line x1="84" y1="8" x2="84" y2="112" stroke="#6b4a2b" strokeWidth="4" strokeLinecap="round" />
      <path d="M78 14 84 2l6 12z" fill="#9a9081" stroke="#2a2119" strokeWidth="2" strokeLinejoin="round" />
      <rect x="26" y="46" width="44" height="50" rx="10" fill="#b9a27a" stroke="#2a2119" strokeWidth="3" />
      <path d="M30 60h36M30 72h36" stroke="#2a2119" strokeWidth="2" opacity="0.5" />
      <rect x="32" y="94" width="12" height="22" rx="4" fill="#8a6a45" stroke="#2a2119" strokeWidth="3" />
      <rect x="52" y="94" width="12" height="22" rx="4" fill="#8a6a45" stroke="#2a2119" strokeWidth="3" />
      <rect x="14" y="50" width="14" height="34" rx="7" fill="#d8b48a" stroke="#2a2119" strokeWidth="3" />
      <rect x="68" y="50" width="14" height="34" rx="7" fill="#d8b48a" stroke="#2a2119" strokeWidth="3" />
      <circle cx="48" cy="30" r="17" fill="#d8b48a" stroke="#2a2119" strokeWidth="3" />
      <path d="M31 30c0-12 8-20 17-20s17 8 17 20H31z" fill="#9a9081" stroke="#2a2119" strokeWidth="3" strokeLinejoin="round" />
      <path d="M48 6v8" stroke="#2a2119" strokeWidth="3" strokeLinecap="round" />
      <path d="M34 36c2 10 8 12 14 12s12-2 14-12c-4 3-9 4-14 4s-10-1-14-4z" fill="#6b4a2b" stroke="#2a2119" strokeWidth="2" />
      <path d="M40 31h4M52 31h4" stroke="#2a2119" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

/** Young David the shepherd: tunic, belt, sling hand raised. */
function DavidArt() {
  return (
    <svg width="56" height="68" viewBox="0 0 56 68" aria-hidden="true">
      <path d="M14 30h28l4 30H10z" fill="#c78a2c" stroke="#2a2119" strokeWidth="3" strokeLinejoin="round" />
      <path d="M12 44h32" stroke="#7c4a1e" strokeWidth="3" />
      <path d="M20 60v6M36 60v6" stroke="#2a2119" strokeWidth="3" strokeLinecap="round" />
      <path d="M40 34 46 18" stroke="#2a2119" strokeWidth="5" strokeLinecap="round" />
      <path d="M40 34 46 18" stroke="#d8b48a" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="28" cy="18" r="11" fill="#d8b48a" stroke="#2a2119" strokeWidth="3" />
      <path d="M17 16c1-7 6-10 11-10s10 3 11 10c-3-3-7-4-11-4s-8 1-11 4z" fill="#4a3020" stroke="#2a2119" strokeWidth="2" />
      <circle cx="24" cy="19" r="1.5" fill="#2a2119" />
      <circle cx="32" cy="19" r="1.5" fill="#2a2119" />
      <path d="M24 24c2 2 6 2 8 0" stroke="#2a2119" strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
  );
}

/** Gold rays and dust where the stone lands. */
function HitBurst() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-16 -translate-x-1/2">
      {Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * Math.PI * 2;
        return (
          <motion.span
            key={i}
            className="absolute block h-3 w-3 rounded-full"
            style={{ background: i % 2 ? '#e0a83a' : '#f4c76a', border: '2px solid #2a2119' }}
            initial={{ x: 0, y: 0, scale: 0.4, opacity: 1 }}
            animate={{ x: Math.cos(a) * 70, y: Math.sin(a) * 70, scale: 1, opacity: 0 }}
            transition={{ duration: 0.8, delay: 0.3, ease: 'easeOut' }}
          />
        );
      })}
    </div>
  );
}

export default SlingAimingGame;
