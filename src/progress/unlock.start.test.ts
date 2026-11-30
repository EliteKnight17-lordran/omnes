import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { findStartStory, isUnlocked } from './unlock';
import type { ProgressRecord } from './progress';
import type { StoryIndexEntry } from '../content/types';

// Feature: bible-story-quest, Property 2: Start Adventure targets the right story
// **Validates: Requirements 1.3**

const indexArb: fc.Arbitrary<StoryIndexEntry[]> = fc
  .uniqueArray(fc.string({ minLength: 1, maxLength: 6 }), { maxLength: 8 })
  .map((ids) => ids.map((id) => ({ id, file: `${id}.json` })));

const progressFor = (index: StoryIndexEntry[]): fc.Arbitrary<ProgressRecord> =>
  fc.record({
    badges: fc
      .array(fc.oneof(fc.constantFrom(...index.map((e) => e.id), 'unknown'), fc.string({ maxLength: 4 })), {
        maxLength: 10,
      })
      .map((ids) => ids.map((storyId) => ({ storyId, completedAt: '2024-01-01T00:00:00.000Z' }))),
    soundOn: fc.boolean(),
  });

const scenarioArb = indexArb.chain((index) => progressFor(index).map((progress) => ({ index, progress })));

describe('findStartStory', () => {
  it('Property 2: returns first unlocked story without a badge, else the first story', () => {
    fc.assert(
      fc.property(scenarioArb, ({ index, progress }) => {
        const result = findStartStory(index, progress);
        if (index.length === 0) {
          expect(result).toBeUndefined();
          return;
        }
        const has = (id: string) => progress.badges.some((b) => b.storyId === id);
        const expected = index.find(
          (e, i) => (i === 0 || has(index[i - 1].id)) && !has(e.id),
        );
        expect(result).toBe(expected ?? index[0]);
        if (expected) expect(isUnlocked(expected.id, index, progress)).toBe(true);
      }),
      { numRuns: 200 },
    );
  });
});
