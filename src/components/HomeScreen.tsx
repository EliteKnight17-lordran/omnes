import type { Story, StoryIndexEntry } from '../content/types';
import type { ProgressRecord } from '../progress/progress';
import { useState } from 'react';
import { findStartStory, isUnlocked } from '../progress/unlock';
import { loadUnlockAll, saveUnlockAll } from '../progress/unlockAll';
import { MotionWrapper } from './MotionWrapper';
import { SoundToggle } from './Sound';
import { StoryCard } from './StoryCard';
import { useFocusHeading } from './useFocusHeading';

export interface HomeScreenProps {
  /** Entries for the stories that loaded successfully, in Story_Index order. */
  index: StoryIndexEntry[];
  /** Loaded stories (any order); matched to the index by id. */
  stories: Story[];
  progress: ProgressRecord;
  loading?: boolean;
  onOpenStory: (storyId: string) => void;
  /** Back to the kids' open-Bible home. */
  onBack?: () => void;
}

/**
 * Title, "Start Adventure", one Story_Card per story in index order, Badges
 * and the Sound_Toggle (Requirements 1.1-1.8, 8.2, 9.5, 13.2). Cards come
 * from the data, so a story added to the index needs no code change.
 */
export function HomeScreen({ index, stories, progress, loading = false, onOpenStory, onBack }: HomeScreenProps) {
  const headingRef = useFocusHeading<HTMLHeadingElement>('home');
  const byId = new Map(stories.map((s) => [s.id, s]));
  const entries = index.filter((e) => byId.has(e.id));
  const [unlockAll, setUnlockAll] = useState(loadUnlockAll);
  const start = findStartStory(entries, progress, unlockAll);
  const toggleUnlockAll = () => {
    saveUnlockAll(!unlockAll);
    setUnlockAll(!unlockAll);
  };

  return (
    <MotionWrapper motionKey="home" className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            {onBack && (
              <button type="button" className="btn-secondary px-4" onClick={onBack} aria-label="Back">
                <span aria-hidden="true">←</span>
              </button>
            )}
            <span aria-hidden="true" className="text-3xl md:text-5xl">
              🗺️
            </span>
            <h1 ref={headingRef} className="m-0 text-3xl font-black md:text-5xl">
              Explore the Bible
            </h1>
          </div>
          <SoundToggle />
        </div>
        <p className="m-0 text-lg font-semibold">Pick a story and learn at your own pace.</p>
        <div className="ornament" aria-hidden="true">
          ✝
        </div>
      </header>

      <button
        type="button"
        className="btn self-start text-xl"
        aria-disabled={start ? undefined : true}
        onClick={() => {
          if (start) onOpenStory(start.id);
        }}
      >
        Start Adventure
      </button>

      {loading ? (
        <p role="status">Loading stories…</p>
      ) : entries.length === 0 ? (
        <p role="status">No stories are available right now.</p>
      ) : (
        <ul className="m-0 grid list-none grid-cols-1 gap-4 p-0 md:grid-cols-2">
          {entries.map((entry, i) => {
            const story = byId.get(entry.id)!;
            const prerequisite = i > 0 ? byId.get(entries[i - 1].id) : undefined;
            return (
              <li key={entry.id}>
                <StoryCard
                  title={story.title}
                  scriptureReference={story.scriptureReference}
                  unlocked={isUnlocked(entry.id, entries, progress, unlockAll)}
                  hasBadge={progress.badges.some((b) => b.storyId === entry.id)}
                  prerequisiteTitle={prerequisite?.title}
                  onOpen={() => onOpenStory(entry.id)}
                />
              </li>
            );
          })}
        </ul>
      )}

      <section aria-label="Coming soon" className="flex flex-col gap-2">
        <h2 className="m-0 text-xl font-black">Coming soon</h2>
        <ul className="m-0 grid list-none grid-cols-2 gap-2 p-0">
          {[
            ['🚢', "Noah's Ark", 'Genesis 6-9'],
            ['🌊', 'Moses and the Red Sea', 'Exodus 14'],
            ['🐋', 'Jonah', 'Jonah 1-3'],
            ['🐑', 'The Lost Sheep', 'Luke 15'],
          ].map(([e, t, r]) => (
            <li key={t} className="rounded-2xl border-2 border-dashed border-[#8a7a66] p-3 font-bold text-[#4a3b2c]">
              <span aria-hidden="true" className="text-2xl">
                {e}{' '}
              </span>
              {t}
              <span className="block font-semibold">{r}</span>
            </li>
          ))}
        </ul>
      </section>

      {entries.length > 1 && (
        <button
          type="button"
          className="btn-secondary self-center text-base"
          aria-pressed={unlockAll}
          data-testid="unlock-all"
          onClick={toggleUnlockAll}
        >
          {unlockAll ? '🔒 Lock stories again' : '🔓 Unlock all stories (for testing)'}
        </button>
      )}
    </MotionWrapper>
  );
}

export default HomeScreen;
