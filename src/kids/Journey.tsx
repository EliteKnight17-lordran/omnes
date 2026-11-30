import { motion, useReducedMotion } from 'framer-motion';
import type { Story } from '../content/types';
import type { ProgressRecord } from '../progress/progress';
import { KidsHeader } from './ui';
import { Icon } from '../icons/Icon';
import { LEVELS, encouragementForDay, levelFor } from './daily';

/** My journey: level, finished stories with dates, and what's next. */
export function Journey({ stories, progress, onBack }: { stories: Story[]; progress: ProgressRecord; onBack: () => void }) {
  const reduced = useReducedMotion() ?? false;
  const done = progress.badges.length;
  const lv = levelFor(done);
  return (
    <div className="flex flex-col gap-5">
      <KidsHeader title="My journey" onBack={onBack} focusKey="journey" />
      <section className="card flex flex-col gap-2 p-5" data-testid="journey-level">
        <p className="m-0 text-lg font-bold">Level {lv.level}</p>
        <p className="m-0 text-3xl font-black">{lv.name}</p>
        <div className="h-4 w-full overflow-hidden rounded-full border-2 border-ink bg-parchment-dark" aria-hidden="true">
          <motion.div
            className="h-full bg-gold"
            initial={{ width: 0 }}
            animate={{ width: `${((lv.level - 1) / (LEVELS.length - 1)) * 100}%` }}
            transition={{ duration: reduced ? 0 : 0.8 }}
          />
        </div>
        <p className="m-0 font-semibold">
          {lv.next ? `Finish one more story to become a ${lv.next}!` : 'You reached the top level!'}
        </p>
        <p className="m-0 text-lg font-bold">{encouragementForDay()}</p>
      </section>
      <section className="flex flex-col gap-3" aria-label="Stories">
        {stories.map((s) => {
          const badge = progress.badges.find((b) => b.storyId === s.id);
          return (
            <div key={s.id} className="card flex items-center gap-3 p-4">
              <span className={badge ? 'text-brand-700' : 'text-[#b5a58f]'}>
                <Icon name={badge ? 'medal' : 'book'} size={36} />
              </span>
              <div className="flex-1">
                <p className="m-0 text-lg font-black">{s.title}</p>
                <p className="m-0 font-semibold">{badge ? `Finished ${badge.completedAt}` : 'Not yet. You can do it!'}</p>
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}
