import type { StoryIndexEntry } from '../content/types';
import type { ProgressRecord } from './progress';

function hasBadge(progress: ProgressRecord, storyId: string): boolean {
  return progress.badges.some((b) => b.storyId === storyId);
}

/**
 * Pure. The first story is always unlocked; story n (n > 0) is unlocked
 * only when story n-1 has a Badge. Unknown story ids are locked.
 * `unlockAll` (the testing switch) opens every known story.
 */
export function isUnlocked(
  storyId: string,
  index: StoryIndexEntry[],
  progress: ProgressRecord,
  unlockAll = false,
): boolean {
  const position = index.findIndex((e) => e.id === storyId);
  if (position < 0) return false;
  if (position === 0 || unlockAll) return true;
  return hasBadge(progress, index[position - 1].id);
}

/**
 * Pure. Returns the first unlocked story without a Badge, or the first story
 * if every unlocked story has a Badge. Returns undefined for an empty index.
 */
export function findStartStory(
  index: StoryIndexEntry[],
  progress: ProgressRecord,
  unlockAll = false,
): StoryIndexEntry | undefined {
  const next = index.find(
    (entry) => isUnlocked(entry.id, index, progress, unlockAll) && !hasBadge(progress, entry.id),
  );
  return next ?? index[0];
}
