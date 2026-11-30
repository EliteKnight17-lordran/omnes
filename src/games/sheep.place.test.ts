import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { placeInFlock, type SheepState } from './sheep';

// Feature: bible-story-quest, Property 8: Placing a sheep in the flock only affects that sheep
// **Validates: Requirements 3.2, 3.3, 3.4, 3.5**

const sheepListArb = fc
  .uniqueArray(fc.string({ minLength: 1, maxLength: 6 }), { minLength: 0, maxLength: 12 })
  .chain((ids) =>
    fc.tuple(...ids.map(() => fc.boolean())).map((flags) =>
      ids.map((id, i): SheepState => ({ id, inFlock: flags[i] })),
    ),
  );

describe('Property 8: placeInFlock only affects the targeted sheep', () => {
  it('marks only the target in flock, leaves others unchanged, and does not mutate input', () => {
    fc.assert(
      fc.property(sheepListArb, fc.string({ minLength: 1, maxLength: 6 }), (sheep, anyId) => {
        const before = JSON.parse(JSON.stringify(sheep));
        const result = placeInFlock(sheep, anyId);

        expect(sheep).toEqual(before);
        expect(result).toHaveLength(sheep.length);
        result.forEach((s, i) => {
          expect(s.id).toBe(sheep[i].id);
          if (s.id === anyId) expect(s.inFlock).toBe(true);
          else expect(s.inFlock).toBe(sheep[i].inFlock);
        });
      }),
      { numRuns: 100 },
    );
  });

  it('never puts a sheep in the flock when the id is unknown', () => {
    fc.assert(
      fc.property(sheepListArb, (sheep) => {
        expect(placeInFlock(sheep, '__missing__')).toEqual(sheep);
      }),
      { numRuns: 100 },
    );
  });
});
