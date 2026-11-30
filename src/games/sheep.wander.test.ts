import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { wanderStep } from './SheepHerdingGame';

describe('wandering sheep', () => {
  it('always stay inside the field', () => {
    fc.assert(
      fc.property(
        fc.double({ min: 0, max: 100, noNaN: true }),
        fc.double({ min: 0, max: 100, noNaN: true }),
        fc.double({ min: 0, max: 0.999, noNaN: true }),
        (left, top, r) => {
          const n = wanderStep({ left, top }, () => r);
          expect(n.left).toBeGreaterThanOrEqual(4);
          expect(n.left).toBeLessThanOrEqual(80);
          expect(n.top).toBeGreaterThanOrEqual(4);
          expect(n.top).toBeLessThanOrEqual(70);
        },
      ),
    );
  });

  it('move to a new spot', () => {
    expect(wanderStep({ left: 40, top: 40 }, () => 0.9)).not.toEqual({ left: 40, top: 40 });
  });
});
