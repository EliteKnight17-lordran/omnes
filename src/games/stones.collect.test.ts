import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { collectStone, type StoneCollectionState } from './stones';

/**
 * Property 12: Collecting a stone only changes the pouch for non-distractions
 * **Validates: Requirements 5.2, 5.3, 5.4**
 */
const stateArb: fc.Arbitrary<StoneCollectionState> = fc.record({
  collected: fc.uniqueArray(fc.string({ minLength: 1, maxLength: 6 }), { maxLength: 8 }),
  required: fc.integer({ min: 1, max: 10 }),
});

describe('Property 12: collectStone', () => {
  it('adds a new non-distraction object exactly once', () => {
    fc.assert(
      fc.property(stateArb, fc.string({ minLength: 1, maxLength: 6 }), (state, id) => {
        fc.pre(!state.collected.includes(id));
        const next = collectStone(state, id, false);
        expect(next.collected).toHaveLength(state.collected.length + 1);
        expect(next.collected).toContain(id);
        expect(next.collected.slice(0, -1)).toEqual(state.collected);
      }),
      { numRuns: 100 },
    );
  });

  it('leaves the pouch unchanged for distractions', () => {
    fc.assert(
      fc.property(stateArb, fc.string({ minLength: 1, maxLength: 6 }), (state, id) => {
        const next = collectStone(state, id, true);
        expect(next.collected).toEqual(state.collected);
        expect(next.collected.length).toBe(state.collected.length);
      }),
      { numRuns: 100 },
    );
  });

  it('does not collect the same stone twice', () => {
    fc.assert(
      fc.property(stateArb, fc.string({ minLength: 1, maxLength: 6 }), (state, id) => {
        const once = collectStone(state, id, false);
        const twice = collectStone(once, id, false);
        expect(twice.collected).toEqual(once.collected);
      }),
      { numRuns: 100 },
    );
  });
});
