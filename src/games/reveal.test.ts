import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { isRevealComplete, revealNext, startReveal } from './reveal';

describe('Tap_Reveal rules', () => {
  it('reveals one item per tap and stops at the total', () => {
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 10 }), fc.integer({ min: 0, max: 20 }), (total, taps) => {
        let s = startReveal(total);
        for (let i = 0; i < taps; i++) s = revealNext(s);
        expect(s.revealed).toBe(Math.min(taps, total));
        expect(isRevealComplete(s)).toBe(taps >= total);
      }),
    );
  });

  it('returns the same state once complete', () => {
    const done = { revealed: 3, total: 3 };
    expect(revealNext(done)).toBe(done);
  });
});
