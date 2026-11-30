import { describe, it } from 'vitest';
import * as fc from 'fast-check';
import { isUnlocked } from './unlock';
import type { StoryIndexEntry } from '../content/types';
import type { ProgressRecord } from './progress';

// Unique ids so positions are unambiguous; badges may reference ids outside the index.
const indexArb = fc
  .uniqueArray(fc.stringMatching(/^[a-z]{1,8}$/), { maxLength: 8 })
  .map((ids): StoryIndexEntry[] => ids.map((id) => ({ id, file: `${id}.json` })));

const progressArb = (index: StoryIndexEntry[]): fc.Arbitrary<ProgressRecord> =>
  fc.record({
    badges: fc
      .tuple(
        fc.subarray(index.map((e) => e.id)),
        fc.array(fc.stringMatching(/^[A-Z]{1,4}$/), { maxLength: 3 }),
      )
      .map(([ids, extra]) =>
        [...ids, ...extra].map((storyId) => ({ storyId, completedAt: '2024-01-01T00:00:00.000Z' })),
      ),
    soundOn: fc.boolean(),
  });

const scenarioArb = indexArb.chain((index) =>
  progressArb(index).map((progress) => ({ index, progress })),
);

describe('unlock chain', () => {
  /**
   * Feature: bible-story-quest, Property 3: Unlock chain follows Badges in order
   * **Validates: Requirements 1.6, 1.7**
   */
  it('first story is always unlocked; story n is unlocked iff story n-1 has a Badge', () => {
    fc.assert(
      fc.property(scenarioArb, ({ index, progress }) => {
        const badged = new Set(progress.badges.map((b) => b.storyId));
        return index.every((entry, n) =>
          n === 0
            ? isUnlocked(entry.id, index, progress) === true
            : isUnlocked(entry.id, index, progress) === badged.has(index[n - 1].id),
        );
      }),
      { numRuns: 100 },
    );
  });
});
