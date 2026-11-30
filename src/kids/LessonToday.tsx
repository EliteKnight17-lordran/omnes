import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import type { Story } from '../content/types';
import { useSound } from '../components/Sound';
import { KidsHeader } from './ui';
import { pickLesson } from './lesson';
import { Icon } from '../icons/Icon';

const LAST = 'omnes.lastLesson';
const readLast = () => {
  try {
    return localStorage.getItem(LAST);
  } catch {
    return null;
  }
};

/** "What lesson today?": the titles spin like a wheel, then land on today's story. */
export function LessonToday({ stories, onStart, onBack }: { stories: Story[]; onStart: (id: string) => void; onBack: () => void }) {
  const reduced = useReducedMotion() ?? false;
  const { play } = useSound();
  const [chosen] = useState(() => pickLesson(stories, readLast()));
  const [shown, setShown] = useState(0);
  const [landed, setLanded] = useState(reduced);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    if (!chosen || reduced) return;
    const target = stories.findIndex((s) => s.id === chosen.id);
    const spins = stories.length * 3 + target;
    for (let i = 1; i <= spins; i++) {
      // Slows down like a wheel: each step a little longer than the last.
      const at = 60 * i + 4 * i * i;
      timers.current.push(
        window.setTimeout(() => {
          setShown(i % stories.length);
          play('tap');
          if (i === spins) {
            setLanded(true);
            play('success');
          }
        }, at),
      );
    }
    return () => timers.current.forEach(window.clearTimeout);
  }, [chosen, reduced, stories, play]);

  if (!chosen) return <p role="status">No lessons yet.</p>;
  const current = landed ? chosen : stories[shown];

  return (
    <div className="flex flex-col gap-5">
      <KidsHeader title="What lesson today?" onBack={onBack} focusKey="lesson" />
      <motion.div
        className="card flex flex-col items-center gap-3 p-6 text-center"
        animate={landed && !reduced ? { scale: [1, 1.06, 1] } : undefined}
        transition={{ duration: 0.5 }}
        data-testid="lesson-card"
        aria-live="polite"
      >
        <motion.span
          key={current.id + String(landed)}
          aria-hidden="true"
          className="text-brand-700"
          initial={reduced ? undefined : { rotateX: 90, opacity: 0 }}
          animate={{ rotateX: 0, opacity: 1 }}
          transition={{ duration: 0.15 }}
        >
          <Icon name={current.id === 'creation' ? 'sun' : current.id === 'david-and-goliath' ? 'sling' : 'book'} size={84} />
        </motion.span>
        <p className="m-0 text-2xl font-black">{landed ? current.title : '…'}</p>
        <p className="m-0 font-bold text-brand-700">{landed ? current.scriptureReference : 'Spinning…'}</p>
      </motion.div>
      {landed && (
        <motion.button
          type="button"
          className="btn text-xl"
          initial={reduced ? undefined : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          onClick={() => {
            try {
              localStorage.setItem(LAST, chosen.id);
            } catch {
              /* fine */
            }
            onStart(chosen.id);
          }}
        >
          <Icon name="play" size={22} /> Start today’s lesson
        </motion.button>
      )}
    </div>
  );
}
