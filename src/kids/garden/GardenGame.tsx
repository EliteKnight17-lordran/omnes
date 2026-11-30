import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useSound } from '../../components/Sound';
import { useAnnounce } from '../../components/LiveRegion';

/**
 * Grow a Garden, from Jesus' story of the farmer (Mark 4:3-8, 20).
 * Tap a patch of ground to plant. Only good soil grows; the other patches
 * show what happened to the seed, kindly. Then water and sunshine help it grow
 * until it gives a big harvest. Every plant grows the same: nothing is random.
 */
type Patch = 'path' | 'rocks' | 'thorns' | 'good';

const PATCHES: { id: Patch; emoji: string; label: string; hint: string }[] = [
  { id: 'path', emoji: '🛤️', label: 'Path', hint: 'The birds came and ate the seed. 🐦 Try another patch!' },
  { id: 'rocks', emoji: '🪨', label: 'Rocky ground', hint: 'It sprouted, but had no roots and dried up. ☀️ Try another!' },
  { id: 'thorns', emoji: '🌵', label: 'Thorns', hint: 'The thorns grew up and choked it. Try another!' },
  { id: 'good', emoji: '🟫', label: 'Good soil', hint: 'Good soil! Now water it and give it sunshine.' },
];

const STAGES = ['🌰', '🌱', '🌿', '🪴', '🌾'];
export const GARDEN_STEPS = STAGES.length - 1;

export function GardenGame({ onComplete }: { onComplete: () => void }) {
  const reduced = useReducedMotion() ?? false;
  const { play } = useSound();
  const announce = useAnnounce();
  const [planted, setPlanted] = useState(false);
  const [stage, setStage] = useState(0);
  const [message, setMessage] = useState('Tap a patch of ground to plant your seed.');
  const [shake, setShake] = useState<Patch | null>(null);
  const [drops, setDrops] = useState(0);
  const done = stage >= GARDEN_STEPS;

  const say = (m: string) => {
    setMessage(m);
    announce(m);
  };

  const plant = (p: (typeof PATCHES)[number]) => {
    if (planted) return;
    if (p.id === 'good') {
      setPlanted(true);
      play('pop');
      say(p.hint);
    } else {
      setShake(p.id);
      play('oops');
      say(p.hint);
      window.setTimeout(() => setShake(null), 450);
    }
  };

  const grow = (how: 'water' | 'sun') => {
    if (!planted || done) return;
    const next = stage + 1;
    setStage(next);
    setDrops((d) => d + 1);
    play(next >= GARDEN_STEPS ? 'success' : how === 'water' ? 'pop' : 'sparkle');
    if (next >= GARDEN_STEPS) {
      say('A big harvest! Thirty, sixty, even a hundred times more! 🎉');
      onComplete();
    } else say(how === 'water' ? 'Splash! It is growing. 💧' : 'Warm sunshine! Keep going. ☀️');
  };

  return (
    <div className="flex flex-col gap-4">
      <p className="m-0 text-lg">
        Jesus told a story about a farmer who planted seeds. The seed is God’s word, and good soil is a heart that
        listens.
      </p>
      <div className="play-area grid grid-cols-2 gap-3" data-testid="garden">
        {PATCHES.map((p) => {
          const isGood = p.id === 'good';
          return (
            <motion.button
              key={p.id}
              type="button"
              data-testid={`patch-${p.id}`}
              aria-label={`${p.label}${isGood && planted ? `, plant growing, stage ${stage + 1} of ${STAGES.length}` : ''}`}
              className="relative flex min-h-32 flex-col items-center justify-center gap-1 rounded-2xl border-[2.5px] border-ink font-bold"
              style={{ background: isGood ? '#c9a27a' : p.id === 'path' ? '#e8dcc6' : p.id === 'rocks' ? '#d6d0c4' : '#cfdcb8', boxShadow: '0 4px 0 #2a2119' }}
              animate={shake === p.id && !reduced ? { x: [0, -8, 8, -6, 0] } : undefined}
              transition={{ duration: 0.4 }}
              whileTap={reduced ? undefined : { scale: 0.95 }}
              onClick={() => plant(p)}
            >
              <AnimatePresence mode="popLayout">
                <motion.span
                  key={isGood && planted ? stage : 'ground'}
                  aria-hidden="true"
                  className="text-5xl leading-none"
                  initial={reduced ? undefined : { scale: 0, y: 20 }}
                  animate={{ scale: done && isGood && !reduced ? [1, 1.25, 1] : 1, y: 0 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 15 }}
                >
                  {isGood && planted ? STAGES[stage] : p.emoji}
                </motion.span>
              </AnimatePresence>
              <span className="text-base">{p.label}</span>
              {isGood && done && !reduced && (
                <motion.span
                  aria-hidden="true"
                  className="absolute -top-3 right-2 text-2xl"
                  animate={{ y: [0, -6, 0], rotate: [0, 15, 0] }}
                  transition={{ repeat: Infinity, duration: 1.2 }}
                >
                  ✨
                </motion.span>
              )}
            </motion.button>
          );
        })}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button type="button" className="btn" disabled={!planted || done} onClick={() => grow('water')}>
          💧 Water
        </button>
        <button type="button" className="btn" disabled={!planted || done} onClick={() => grow('sun')}>
          ☀️ Sunshine
        </button>
      </div>
      <div className="h-4 w-full overflow-hidden rounded-full border-2 border-ink bg-parchment-dark" aria-hidden="true">
        <motion.div className="h-full bg-sage" animate={{ width: `${(stage / GARDEN_STEPS) * 100}%` }} />
      </div>
      <p className="m-0 min-h-[3rem] text-center text-lg font-bold" data-testid="garden-message">
        {message}
      </p>
      {drops > 0 && done && (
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
