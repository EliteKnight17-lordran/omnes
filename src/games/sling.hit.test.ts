import { describe, it } from 'vitest';
import fc from 'fast-check';
import { recordThrow, isSlingComplete } from './sling';

describe('sling hit completion', () => {
  /**
   * Property 15: A hit marks the scene complete
   * **Validates: Requirements 6.4**
   */
  it('recording a hit always yields scene completion', () => {
    fc.assert(
      fc.property(fc.array(fc.record({ hit: fc.boolean() })), (history) => {
        const next = recordThrow(history, true);
        return isSlingComplete(next) === true;
      }),
      { numRuns: 100 },
    );
  });
});
