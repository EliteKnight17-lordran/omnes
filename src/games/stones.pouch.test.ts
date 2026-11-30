import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { collectedCount, isPouchFull, type StoneCollectionState } from './stones';

// Feature: bible-story-quest, Property 13: Pouch-full and count are consistent
describe('Property 13: pouch-full and count are consistent', () => {
  const stateArb = fc
    .record({
      collected: fc.uniqueArray(fc.string({ minLength: 1 }), { maxLength: 12 }),
      required: fc.integer({ min: 0, max: 12 }),
    })
    .map((s): StoneCollectionState => s);

  it('isPouchFull iff count >= required, and count equals collected length', () => {
    // **Validates: Requirements 5.5, 5.6**
    fc.assert(
      fc.property(stateArb, (state) => {
        expect(collectedCount(state)).toBe(state.collected.length);
        expect(isPouchFull(state)).toBe(collectedCount(state) >= state.required);
      }),
      { numRuns: 100 },
    );
  });
});
