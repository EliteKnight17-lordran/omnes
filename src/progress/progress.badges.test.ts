import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { awardBadge, emptyProgress, type ProgressRecord } from './progress';

const storyIdArb = fc.string({ minLength: 1, maxLength: 12 });
const badgeArb = fc.record({
  storyId: storyIdArb,
  completedAt: fc.integer({ min: 0, max: 4102444800000 }).map((t) => new Date(t)).map((d) => d.toISOString()),
});
// Valid records: at most one badge per story, as the store guarantees.
const recordArb: fc.Arbitrary<ProgressRecord> = fc
  .record({ badges: fc.array(badgeArb, { maxLength: 8 }), soundOn: fc.boolean() })
  .map((r) => ({
    soundOn: r.soundOn,
    badges: r.badges.filter((b, i, a) => a.findIndex((x) => x.storyId === b.storyId) === i),
  }));

const count = (r: ProgressRecord, id: string) => r.badges.filter((b) => b.storyId === id).length;

describe('Property 20: Awarding a Badge is idempotent per story', () => {
  /** **Validates: Requirements 8.5, 7.4** */
  it('yields exactly one badge for the story after one or more awards', () => {
    fc.assert(
      fc.property(
        recordArb,
        storyIdArb,
        fc.integer({ min: 1, max: 5 }),
        fc.array(fc.integer({ min: 0, max: 4102444800000 }).map((t) => new Date(t)), { minLength: 5, maxLength: 5 }),
        (record, storyId, times, dates) => {
          let result = record;
          for (let i = 0; i < times; i++) result = awardBadge(result, storyId, dates[i]);
          expect(count(result, storyId)).toBe(1);
          // Other stories' badges are untouched.
          for (const b of record.badges) {
            if (b.storyId !== storyId) expect(result.badges).toContainEqual(b);
          }
          expect(result.soundOn).toBe(record.soundOn);
        },
      ),
      { numRuns: 100 },
    );
  });

  it('keeps the original badge when re-awarded and does not mutate input', () => {
    const first = awardBadge(emptyProgress(), 'a', new Date('2025-01-01T00:00:00.000Z'));
    const snapshot = JSON.stringify(first);
    const second = awardBadge(first, 'a', new Date('2026-01-01T00:00:00.000Z'));
    expect(second.badges).toEqual(first.badges);
    expect(JSON.stringify(first)).toBe(snapshot);
  });
});
