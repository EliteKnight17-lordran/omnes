import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { isFlockComplete, flockCount, type SheepState } from './sheep';

// Feature: bible-story-quest, Property 9: Flock completion and count are consistent
// **Validates: Requirements 3.6, 3.7**

const sheepListArb = fc.array(
  fc.record({ id: fc.string({ minLength: 1, maxLength: 6 }), inFlock: fc.boolean() }),
  { minLength: 0, maxLength: 20 },
) as fc.Arbitrary<SheepState[]>;

describe('Property 9: flock completion and count are consistent', () => {
  it('isFlockComplete is true iff every sheep is in the flock', () => {
    fc.assert(
      fc.property(sheepListArb, (sheep) => {
        expect(isFlockComplete(sheep)).toBe(sheep.every((s) => s.inFlock));
      }),
      { numRuns: 100 },
    );
  });

  it('flockCount equals the number of sheep with inFlock true', () => {
    fc.assert(
      fc.property(sheepListArb, (sheep) => {
        const expected = sheep.reduce((n, s) => n + (s.inFlock ? 1 : 0), 0);
        expect(flockCount(sheep)).toBe(expected);
        expect(flockCount(sheep) <= sheep.length).toBe(true);
      }),
      { numRuns: 100 },
    );
  });

  it('complete iff count equals total', () => {
    fc.assert(
      fc.property(sheepListArb, (sheep) => {
        expect(isFlockComplete(sheep)).toBe(flockCount(sheep) === sheep.length);
      }),
      { numRuns: 100 },
    );
  });
});
