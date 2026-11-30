import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import type { SceneDef, Story } from '../content/types';
import { Scene } from '../components/Scene';
import { Confetti, KidsHeader } from './ui';
import { GardenGame } from './garden/GardenGame';

interface GameEntry {
  key: string;
  emoji: string;
  title: string;
  from: string;
  scene?: SceneDef;
}

/** Every mini-game from the stories, playable on its own, plus Grow a Garden. */
export function Games({ stories, onBack }: { stories: Story[]; onBack: () => void }) {
  const reduced = useReducedMotion() ?? false;
  const [open, setOpen] = useState<GameEntry | null>(null);
  const [won, setWon] = useState(false);
  const [round, setRound] = useState(0);

  const games: GameEntry[] = [
    { key: 'garden', emoji: '🌱', title: 'Grow a Garden', from: 'Mark 4: the farmer and the seeds' },
    ...stories.flatMap((s) =>
      s.scenes
        .filter((sc) => sc.type !== 'narration' && sc.type !== 'choice')
        .map((sc) => ({ key: `${s.id}/${sc.id}`, emoji: sc.illustration, title: sc.title ?? sc.id, from: s.title, scene: sc })),
    ),
  ];

  if (open) {
    return (
      <div className="flex flex-col gap-4">
        <KidsHeader title={open.title} onBack={() => setOpen(null)} focusKey={`game-${open.key}`} />
        <Confetti show={won} />
        <section className="card p-4" key={round}>
          {open.scene ? (
            <Scene scene={open.scene} index={0} onComplete={() => setWon(true)} />
          ) : (
            <GardenGame onComplete={() => setWon(true)} />
          )}
        </section>
        {won && (
          <button
            type="button"
            className="btn"
            onClick={() => {
              setWon(false);
              setRound((r) => r + 1);
            }}
          >
            🔁 Play again
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <KidsHeader title="Games" onBack={onBack} focusKey="games" />
      <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0">
        {games.map((g) => (
          <li key={g.key}>
            <motion.button
              type="button"
              data-testid={`game-${g.key}`}
              className="card flex h-full w-full flex-col items-start gap-1 p-4 text-left"
              whileTap={reduced ? undefined : { scale: 0.95 }}
              whileHover={reduced ? undefined : { y: -3 }}
              onClick={() => {
                setWon(false);
                setOpen(g);
              }}
            >
              <span aria-hidden="true" className="text-4xl">
                {g.emoji}
              </span>
              <span className="text-lg font-black leading-tight">{g.title}</span>
              <span className="text-[1rem] font-semibold">{g.from}</span>
            </motion.button>
          </li>
        ))}
      </ul>
    </div>
  );
}
