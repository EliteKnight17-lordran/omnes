import { useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useSound } from '../../components/Sound';
import { useAnnounce } from '../../components/LiveRegion';
import { Icon } from '../../icons/Icon';
import { FULL_SPIN, addSpin, angleOf } from '../../games/sling';
import { GARDEN_STEPS, nextStep, type GardenStep } from './steps';

export { GARDEN_STEPS } from './steps';

/**
 * Grow a Garden, from Jesus' story of the farmer (Mark 4:3-8, 20).
 * Every step uses a different move, so it never feels like "tap, tap, tap":
 *   plant   tap the good soil (other patches kindly show what happened)
 *   water   drag the watering can over the plant and hold it there
 *   sun     swipe the clouds away
 *   weeds   tap the weeds to pull them
 *   harvest circle your finger around the plant to gather the grain
 * Each step also has a button, for keyboard and switch users.
 * Every plant grows the same way: nothing is random, nothing is lost.
 */
type Patch = 'path' | 'rocks' | 'thorns' | 'good';

const PATCHES: { id: Patch; label: string; hint: string; bg: string }[] = [
  { id: 'path', label: 'Path', hint: 'The birds came and ate the seed. Try another patch!', bg: '#e8dcc6' },
  { id: 'rocks', label: 'Rocky ground', hint: 'It sprouted, but had no roots and dried up. Try another!', bg: '#d6d0c4' },
  { id: 'thorns', label: 'Thorns', hint: 'The thorns grew up and choked it. Try another!', bg: '#cfdcb8' },
  { id: 'good', label: 'Good soil', hint: 'Good soil! Your seed is planted.', bg: '#c9a27a' },
];

const PROMPTS: Record<GardenStep, string> = {
  plant: 'Tap a patch of ground to plant your seed.',
  water: 'Drag the watering can over your seed and hold it there!',
  sun: 'Swipe the clouds away so the sun can shine!',
  weeds: 'Weeds! Tap them all to pull them out.',
  harvest: 'Circle your finger around the plant to gather the harvest!',
  done: 'A big harvest! Thirty, sixty, even a hundred times more!',
};

const STAGE_OF: Record<GardenStep, number> = { plant: 0, water: 0, sun: 1, weeds: 2, harvest: 3, done: 4 };
const WEEDS = [
  { x: 14, y: 70 },
  { x: 80, y: 64 },
  { x: 24, y: 40 },
  { x: 74, y: 34 },
];

export function GardenGame({ onComplete }: { onComplete: () => void }) {
  const reduced = useReducedMotion() ?? false;
  const { play } = useSound();
  const announce = useAnnounce();
  const [step, setStep] = useState<GardenStep>('plant');
  const [message, setMessage] = useState(PROMPTS.plant);
  const [shake, setShake] = useState<Patch | null>(null);
  const done = step === 'done';

  const say = (m: string) => {
    setMessage(m);
    announce(m);
  };
  const advance = (cheer: string) => {
    const next = nextStep(step);
    setStep(next);
    play(next === 'done' ? 'success' : 'sparkle');
    say(next === 'done' ? PROMPTS.done : `${cheer} ${PROMPTS[next]}`);
    if (next === 'done') onComplete();
  };

  const plant = (p: (typeof PATCHES)[number]) => {
    if (step !== 'plant') return;
    if (p.id === 'good') {
      play('pop');
      setStep('water');
      say(`${p.hint} ${PROMPTS.water}`);
    } else {
      setShake(p.id);
      play('oops');
      say(p.hint);
      window.setTimeout(() => setShake(null), 450);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <p className="m-0 text-lg">
        Jesus told a story about a farmer who planted seeds. The seed is God’s word, and good soil is a heart that
        listens.
      </p>

      {step === 'plant' ? (
        <div className="play-area grid grid-cols-2 gap-3" data-testid="garden">
          {PATCHES.map((p) => (
            <motion.button
              key={p.id}
              type="button"
              data-testid={`patch-${p.id}`}
              aria-label={p.label}
              className="relative flex min-h-32 flex-col items-center justify-center gap-1 rounded-2xl border-[2.5px] border-ink font-bold"
              style={{ background: p.bg, boxShadow: '0 4px 0 #2a2119' }}
              animate={shake === p.id && !reduced ? { x: [0, -8, 8, -6, 0] } : undefined}
              transition={{ duration: 0.4 }}
              whileTap={reduced ? undefined : { scale: 0.95 }}
              onClick={() => plant(p)}
            >
              <PatchArt patch={p.id} />
              <span className="text-base">{p.label}</span>
            </motion.button>
          ))}
        </div>
      ) : (
        <GardenBed step={step} reduced={reduced} onAdvance={advance} play={play} />
      )}

      <div className="h-4 w-full overflow-hidden rounded-full border-2 border-ink bg-parchment-dark" aria-hidden="true">
        <motion.div className="h-full bg-sage" animate={{ width: `${(STAGE_OF[step] / GARDEN_STEPS) * 100}%` }} />
      </div>
      <p className="m-0 min-h-[3rem] text-center text-lg font-bold" data-testid="garden-message">
        {message}
      </p>
      {done && (
        <figure className="verse-scroll m-0">
          <blockquote className="m-0 font-serif text-lg italic">
            “These are those which were sown on the good ground: those who hear the word, and accept it, and bear fruit.”
          </blockquote>
          <figcaption className="mt-1 text-right font-bold">Mark 4:20</figcaption>
        </figure>
      )}
    </div>
  );
}

type Play = ReturnType<typeof useSound>['play'];

/** The planted bed: sky, plant, and whichever tool the current step needs. */
function GardenBed({
  step,
  reduced,
  onAdvance,
  play,
}: {
  step: GardenStep;
  reduced: boolean;
  onAdvance: (cheer: string) => void;
  play: Play;
}) {
  const bedRef = useRef<HTMLDivElement | null>(null);
  const plantRef = useRef<HTMLDivElement | null>(null);

  // Watering: drag the can; pouring fills while it is over the plant.
  const [can, setCan] = useState({ x: 0, y: 0, dragging: false });
  const [pour, setPour] = useState(0);
  const [over, setOver] = useState(false);
  useEffect(() => {
    if (step !== 'water' || !over) return;
    const id = window.setInterval(() => {
      setPour((p) => Math.min(1, p + 0.08));
    }, 90);
    return () => window.clearInterval(id);
  }, [step, over]);
  useEffect(() => {
    if (step === 'water' && pour >= 1) {
      setOver(false);
      setPour(0);
      onAdvance('Splash! It sprouted!');
    }
  }, [pour, step, onAdvance]);

  // Sunshine: swipe the clouds away.
  const [clouds, setClouds] = useState([0, 0, 0]); // how far each cloud has been pushed (0..1)
  const swipe = useRef<{ x: number } | null>(null);
  const cloudsGone = clouds.every((c) => c >= 1);
  useEffect(() => {
    if (step === 'sun' && cloudsGone) onAdvance('Warm sunshine! It grew taller!');
  }, [cloudsGone, step, onAdvance]);
  const pushCloud = (amount: number) =>
    setClouds((cs) => {
      const i = cs.findIndex((c) => c < 1);
      if (i < 0) return cs;
      const next = [...cs];
      next[i] = Math.min(1, next[i] + amount);
      if (next[i] >= 1) play('whoosh');
      return next;
    });

  // Weeds: tap each one.
  const [weeds, setWeeds] = useState(WEEDS.map(() => true));
  useEffect(() => {
    if (step === 'weeds' && weeds.every((w) => !w)) onAdvance('All clean! Look at it grow!');
  }, [weeds, step, onAdvance]);
  const pull = (i: number) => {
    play('pop');
    setWeeds((ws) => ws.map((w, j) => (j === i ? false : w)));
  };

  // Harvest: circle a finger around the plant.
  const [spun, setSpun] = useState(0);
  const lastAngle = useRef<number | null>(null);
  useEffect(() => {
    if (step === 'harvest' && spun >= FULL_SPIN) onAdvance('');
  }, [spun, step, onAdvance]);

  const plantCenter = () => {
    const r = plantRef.current?.getBoundingClientRect();
    return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2, r } : null;
  };

  function onDown(e: ReactPointerEvent<HTMLDivElement>) {
    if ((e.target as HTMLElement).closest('button')) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    if (step === 'sun') swipe.current = { x: e.clientX };
    if (step === 'harvest') {
      const c = plantCenter();
      if (c) lastAngle.current = angleOf(e.clientX - c.x, e.clientY - c.y);
    }
  }
  function onMove(e: ReactPointerEvent<HTMLDivElement>) {
    if (step === 'sun' && swipe.current) {
      const dx = Math.abs(e.clientX - swipe.current.x);
      swipe.current = { x: e.clientX };
      if (dx > 0) pushCloud(dx / 140);
    }
    if (step === 'harvest' && lastAngle.current !== null) {
      const c = plantCenter();
      if (!c) return;
      const a = angleOf(e.clientX - c.x, e.clientY - c.y);
      setSpun((s) => addSpin(s, lastAngle.current ?? a, a));
      lastAngle.current = a;
    }
  }
  function onUp() {
    swipe.current = null;
    lastAngle.current = null;
  }

  function onCanDown(e: ReactPointerEvent<HTMLButtonElement>) {
    if (step !== 'water') return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    const start = { px: e.clientX, py: e.clientY, x: can.x, y: can.y };
    const move = (ev: PointerEvent) => {
      const x = start.x + ev.clientX - start.px;
      const y = start.y + ev.clientY - start.py;
      setCan({ x, y, dragging: true });
      const c = plantCenter();
      if (c) setOver(Math.abs(ev.clientX - c.x) < c.r.width && ev.clientY < c.y + 10 && ev.clientY > c.r.top - 120);
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      setOver(false);
      setCan((k) => ({ ...k, dragging: false }));
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  }

  const stage = STAGE_OF[step];
  const harvestFill = Math.min(1, spun / FULL_SPIN);

  return (
    <div className="flex flex-col gap-3">
      <div
        ref={bedRef}
        data-testid="garden"
        data-step={step}
        className="play-area relative h-[22rem] touch-none overflow-hidden rounded-3xl border-[2.5px] border-ink select-none"
        style={{ background: 'linear-gradient(#cfe3ee 0 45%, #9bb97f 45% 58%, #8a6142 58%)' }}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        role="group"
        aria-label={PROMPTS[step]}
      >
        {/* Sun, hidden by clouds until they are swiped away */}
        <motion.div
          aria-hidden="true"
          className="absolute left-1/2 top-4 -translate-x-1/2 text-brand-500"
          animate={reduced ? undefined : { rotate: 360 }}
          transition={{ repeat: Infinity, duration: 14, ease: 'linear' }}
        >
          <Icon name="sun" size={64} strokeWidth={2.5} />
        </motion.div>
        {(step === 'sun' || step === 'water') &&
          clouds.map((c, i) => (
            <motion.button
              key={i}
              type="button"
              tabIndex={-1}
              aria-hidden="true"
              className="absolute top-3"
              style={{ left: `${18 + i * 22}%` }}
              animate={{ x: c * (i % 2 ? 260 : -260), opacity: 1 - c }}
              transition={{ type: 'spring', stiffness: 120, damping: 18 }}
              onClick={() => step === 'sun' && pushCloud(0.5)}
            >
              <CloudArt />
            </motion.button>
          ))}

        {/* The plant */}
        <div ref={plantRef} className="absolute bottom-[34%] left-1/2 h-40 w-28 -translate-x-1/2" aria-hidden="true">
          <PlantArt stage={stage} reduced={reduced} />
          {step === 'harvest' && (
            <svg className="absolute -inset-8 overflow-visible" viewBox="0 0 100 100" aria-hidden="true">
              <circle cx="50" cy="50" r="58" fill="none" stroke="#2a2119" strokeOpacity="0.25" strokeWidth="3" strokeDasharray="5 7" />
              <circle
                cx="50"
                cy="50"
                r="58"
                fill="none"
                stroke="#e0a83a"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={`${harvestFill * 364} 364`}
                transform="rotate(-90 50 50)"
              />
            </svg>
          )}
        </div>

        {/* Water drops while pouring */}
        <AnimatePresence>
          {over &&
            !reduced &&
            [0, 1, 2, 3].map((d) => (
              <motion.span
                key={d}
                aria-hidden="true"
                className="absolute block h-3 w-2 rounded-full bg-[#5b9bd5]"
                style={{ left: `calc(50% + ${(d - 1.5) * 12}px)`, top: '30%' }}
                initial={{ y: 0, opacity: 1 }}
                animate={{ y: 90, opacity: 0 }}
                transition={{ repeat: Infinity, duration: 0.6, delay: d * 0.12 }}
              />
            ))}
        </AnimatePresence>

        {/* Weeds */}
        {step === 'weeds' &&
          WEEDS.map((w, i) =>
            weeds[i] ? (
              <motion.button
                key={i}
                type="button"
                data-testid={`weed-${i}`}
                aria-label={`Pull weed ${i + 1}`}
                className="absolute grid h-14 w-14 -translate-x-1/2 place-items-center"
                style={{ left: `${w.x}%`, top: `${w.y}%` }}
                initial={reduced ? undefined : { scale: 0 }}
                animate={reduced ? { scale: 1 } : { scale: 1, rotate: [-8, 8, -8] }}
                transition={reduced ? undefined : { rotate: { repeat: Infinity, duration: 0.9 } }}
                exit={{ y: -60, opacity: 0 }}
                onClick={() => pull(i)}
              >
                <WeedArt />
              </motion.button>
            ) : null,
          )}

        {/* Watering can */}
        {step === 'water' && (
          <motion.button
            type="button"
            data-testid="watering-can"
            aria-label="Watering can. Drag it over the plant."
            className="absolute bottom-4 left-4 cursor-grab touch-none"
            style={{ x: can.x, y: can.y }}
            animate={reduced || can.dragging ? { rotate: over ? -35 : 0 } : { rotate: [0, -8, 0] }}
            transition={can.dragging ? { duration: 0.15 } : { repeat: Infinity, duration: 1.4 }}
            onPointerDown={onCanDown}
            onClick={(e) => e.preventDefault()}
          >
            <CanArt fill={pour} />
          </motion.button>
        )}

        {step === 'water' && pour > 0 && (
          <div className="absolute right-4 top-4 h-3 w-24 overflow-hidden rounded-full border-2 border-ink bg-parchment" aria-hidden="true">
            <div className="h-full bg-[#5b9bd5]" style={{ width: `${pour * 100}%` }} />
          </div>
        )}
      </div>

      {/* Buttons for keyboard and switch users; they do the same thing as the gestures. */}
      {step === 'water' && (
        <button type="button" className="btn" onClick={() => onAdvance('Splash! It sprouted!')}>
          Water the plant
        </button>
      )}
      {step === 'sun' && (
        <button type="button" className="btn" onClick={() => setClouds([1, 1, 1])}>
          Move the clouds
        </button>
      )}
      {step === 'harvest' && (
        <button type="button" className="btn" onClick={() => setSpun(FULL_SPIN)}>
          Gather the harvest
        </button>
      )}
    </div>
  );
}

function PatchArt({ patch }: { patch: Patch }) {
  if (patch === 'path') return <Icon name="steps" size={44} />;
  if (patch === 'rocks') return <Icon name="stone" size={44} />;
  if (patch === 'good') return <Icon name="garden" size={44} />;
  return (
    <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 20 8 8l2 6 2-10 2 10 2-6 4 12" />
    </svg>
  );
}

/** A plant that grows in five stages: seed, sprout, leaves, tall stalk, grain. */
function PlantArt({ stage, reduced }: { stage: number; reduced: boolean }) {
  const h = [8, 40, 70, 110, 130][stage];
  return (
    <motion.svg
      viewBox="0 0 112 160"
      className="h-full w-full overflow-visible"
      animate={reduced ? undefined : { rotate: [-2, 2, -2] }}
      transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
      style={{ originX: '50%', originY: '100%' }}
    >
      <ellipse cx="56" cy="158" rx="30" ry="6" fill="#5e4030" />
      {stage === 0 ? (
        <ellipse cx="56" cy="150" rx="9" ry="7" fill="#a0703c" stroke="#2a2119" strokeWidth="2.5" />
      ) : (
        <>
          <motion.path
            d={`M56 158 V${158 - h}`}
            stroke="#5d8a43"
            strokeWidth="6"
            strokeLinecap="round"
            initial={false}
            animate={{ d: `M56 158 V${158 - h}` }}
          />
          {stage >= 1 && <Leaf x={56} y={150 - h * 0.4} dir={-1} />}
          {stage >= 2 && <Leaf x={56} y={150 - h * 0.6} dir={1} />}
          {stage >= 3 && <Leaf x={56} y={150 - h * 0.8} dir={-1} />}
          {stage >= 4 &&
            [-22, 0, 22].map((dx) => (
              <g key={dx}>
                <path d={`M56 ${158 - h + 10} L${56 + dx} ${158 - h - 6}`} stroke="#5d8a43" strokeWidth="4" />
                <ellipse cx={56 + dx} cy={158 - h - 14} rx="8" ry="16" fill="#e0a83a" stroke="#2a2119" strokeWidth="2.5" />
              </g>
            ))}
        </>
      )}
    </motion.svg>
  );
}

function Leaf({ x, y, dir }: { x: number; y: number; dir: 1 | -1 }) {
  return (
    <path
      d={`M${x} ${y} q${dir * 18} -18 ${dir * 32} -6 q${dir * -14} 16 ${dir * -32} 6z`}
      fill="#7fb35e"
      stroke="#2a2119"
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
  );
}

function CloudArt() {
  return (
    <svg width="96" height="54" viewBox="0 0 96 54" aria-hidden="true">
      <path
        d="M20 48a16 16 0 0 1 2-32 20 20 0 0 1 38-4 15 15 0 0 1 22 14 11 11 0 0 1-4 22z"
        fill="#fffaf2"
        stroke="#2a2119"
        strokeWidth="3"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function WeedArt() {
  return (
    <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#3f5f2b" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
      <path d="M12 21V11M12 14c-3 0-5-2-6-5 3 0 5 1 6 4M12 12c3 0 5-2 6-6-3 0-5 2-6 5M12 17c-2 0-4-1-5-3" />
      <circle cx="12" cy="9" r="1.6" fill="#b06ab3" stroke="none" />
    </svg>
  );
}

/** Watering can; the water inside drains as it pours. */
function CanArt({ fill }: { fill: number }) {
  return (
    <svg width="78" height="60" viewBox="0 0 78 60" aria-hidden="true">
      <path d="M50 22 74 8l2 4-22 18" fill="#7d9a6a" stroke="#2a2119" strokeWidth="3" strokeLinejoin="round" />
      <rect x="8" y="18" width="44" height="38" rx="8" fill="#7d9a6a" stroke="#2a2119" strokeWidth="3" />
      <rect x="12" y={22 + 30 * fill} width="36" height={30 - 30 * fill} rx="4" fill="#5b9bd5" opacity="0.7" />
      <path d="M16 18a14 12 0 0 1 28 0" fill="none" stroke="#2a2119" strokeWidth="3" />
    </svg>
  );
}
