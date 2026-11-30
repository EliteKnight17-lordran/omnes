import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { deserializeProgress, serializeProgress, type ProgressRecord } from './progress';

const progressArb: fc.Arbitrary<ProgressRecord> = fc.record({
  badges: fc.array(
    fc.record({
      storyId: fc.string(),
      completedAt: fc.date({ noInvalidDate: true }).map((d) => d.toISOString()),
    }),
    { maxLength: 20 },
  ),
  soundOn: fc.boolean(),
});

describe('progress round trip', () => {
  /**
   * Property 18: Progress round-trips through serialization
   * **Validates: Requirements 8.1, 8.2, 8.3, 13.5**
   */
  it('deserializeProgress(serializeProgress(r)) equals r', () => {
    fc.assert(
      fc.property(progressArb, (record) => {
        expect(deserializeProgress(serializeProgress(record))).toEqual(record);
      }),
      { numRuns: 100 },
    );
  });
});
