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
}

/**
 * Title, "Start Adventure", one Story_Card per story in index order, Badges
 * and the Sound_Toggle (Requirements 1.1-1.8, 8.2, 9.5, 13.2). Cards come
 * from the data, so a story added to the index needs no code change.
 */
export function HomeScreen({ index, stories, progress, loading = false, onOpenStory }: HomeScreenProps) {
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
            <span aria-hidden="true" className="text-3xl md:text-5xl">
              📖
            </span>
            <h1 ref={headingRef} className="m-0 text-3xl font-extrabold text-brand-700 md:text-5xl">
              Bible Story Quest
            </h1>
          </div>
          <SoundToggle />
        </div>
        <p className="m-0 font-serif text-lg italic">Stories from God's Word, for little shepherds.</p>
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
