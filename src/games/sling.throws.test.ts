import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { recordThrow, isSlingComplete, type ThrowResult } from './sling';

/**
 * Feature: bible-story-quest, Property 14: Misses never block further throws
 * **Validates: Requirements 6.3**
 */
describe('Property 14: Misses never block further throws', () => {
  // Any sequence of misses (a hit would complete the scene), of any length.
  const missesOnly = fc.array(fc.constant<ThrowResult>({ hit: false }), { maxLength: 500 });

  it('after any run of misses, another throw is recorded and the scene stays incomplete', () => {
    fc.assert(
      fc.property(missesOnly, fc.boolean(), (history, nextHit) => {
        const before = [...history];
        const next = recordThrow(history, nextHit);
        expect(next).toHaveLength(history.length + 1);
        expect(next[next.length - 1]).toEqual({ hit: nextHit });
        expect(history).toEqual(before); // input not mutated
        expect(isSlingComplete(history)).toBe(false); // misses never complete
      }),
      { numRuns: 100 },
    );
  });

  it('repeated misses can continue indefinitely without any limit', () => {
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 2000 }), (n) => {
        let history: ThrowResult[] = [];
        for (let i = 0; i < n; i++) history = recordThrow(history, false);
        expect(history).toHaveLength(n);
        expect(isSlingComplete(history)).toBe(false);
        expect(recordThrow(history, true)).toHaveLength(n + 1);
      }),
      { numRuns: 100 },
    );
  });
});
