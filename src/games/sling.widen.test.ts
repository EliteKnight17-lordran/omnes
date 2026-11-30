import { describe, it } from 'vitest';
import fc from 'fast-check';
import { shouldWidenTarget, type ThrowResult } from './sling';

const throwsArb: fc.Arbitrary<ThrowResult[]> = fc.array(
  fc.record({ hit: fc.boolean() }),
  { maxLength: 30 },
);

describe('sling widening', () => {
  // **Feature: bible-story-quest, Property 16: Three consecutive misses widens the target**
  // **Validates: Requirements 6.5**
  it('widens iff the three most recent throws are all misses', () => {
    fc.assert(
      fc.property(throwsArb, (history) => {
        const last3 = history.slice(-3);
        const expected = history.length >= 3 && last3.every((t) => !t.hit);
        return shouldWidenTarget(history) === expected;
      }),
      { numRuns: 100 },
    );
  });
});
