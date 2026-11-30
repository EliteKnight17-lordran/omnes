import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { deserializeProgress, emptyProgress, PROGRESS_VERSION } from './progress';

const EMPTY = { badges: [], soundOn: false };

const validBadge = fc.record({ storyId: fc.string(), completedAt: fc.string() });

// Raw values that are never a valid serialized ProgressRecord.
const invalidRaw: fc.Arbitrary<string | null> = fc.oneof(
  fc.constant(null),
  fc.constant(''),
  // Arbitrary text that is (almost surely) not valid JSON for a record.
  fc.string().filter((s) => {
    try {
      const v = JSON.parse(s);
      return typeof v !== 'object' || v === null || Array.isArray(v);
    } catch {
      return true;
    }
  }),
  // Truncated JSON
  fc
    .tuple(fc.array(validBadge), fc.boolean(), fc.nat(50))
    .map(([badges, soundOn, cut]) => {
      const full = JSON.stringify({ version: PROGRESS_VERSION, badges, soundOn });
      return full.slice(0, Math.max(0, full.length - 1 - cut));
    }),
  // Valid JSON of non-object / array shape
  fc.oneof(fc.integer(), fc.boolean(), fc.string(), fc.array(fc.integer())).map((v) => JSON.stringify(v)),
  // Wrong version
  fc
    .tuple(
      fc.array(validBadge),
      fc.boolean(),
      fc.oneof(fc.integer().filter((n) => n !== PROGRESS_VERSION), fc.string(), fc.constant(null)),
    )
    .map(([badges, soundOn, version]) => JSON.stringify({ version, badges, soundOn })),
  // Missing / wrong-typed soundOn
  fc
    .tuple(fc.array(validBadge), fc.oneof(fc.string(), fc.integer(), fc.constant(null)))
    .map(([badges, soundOn]) => JSON.stringify({ version: PROGRESS_VERSION, badges, soundOn })),
  fc.array(validBadge).map((badges) => JSON.stringify({ version: PROGRESS_VERSION, badges })),
  // Badges not an array, or containing malformed entries
  fc
    .tuple(fc.oneof(fc.string(), fc.integer(), fc.constant(null), fc.object()), fc.boolean())
    .map(([badges, soundOn]) => JSON.stringify({ version: PROGRESS_VERSION, badges, soundOn })),
  fc
    .tuple(
      fc.array(validBadge),
      fc.oneof(
        fc.constant(null),
        fc.integer(),
        fc.string(),
        fc.record({ storyId: fc.integer(), completedAt: fc.string() }),
        fc.record({ storyId: fc.string() }),
      ),
      fc.boolean(),
    )
    .map(([badges, bad, soundOn]) =>
      JSON.stringify({ version: PROGRESS_VERSION, badges: [...badges, bad], soundOn }),
    ),
);

describe('Property 19: Invalid stored progress always yields the empty default', () => {
  /** **Validates: Requirements 8.4, 13.1** */
  it('returns the empty default without throwing for any invalid raw value', () => {
    fc.assert(
      fc.property(invalidRaw, (raw) => {
        expect(deserializeProgress(raw)).toEqual(EMPTY);
      }),
      { numRuns: 200 },
    );
  });

  it('handles non-string inputs (undefined, numbers, objects) without throwing', () => {
    fc.assert(
      fc.property(fc.anything(), (raw) => {
        expect(deserializeProgress(raw as unknown as string | null)).toEqual(EMPTY);
      }),
      { numRuns: 100 },
    );
  });

  it('returns a fresh default object each time', () => {
    expect(deserializeProgress(null)).toEqual(emptyProgress());
    expect(deserializeProgress(null)).not.toBe(deserializeProgress(null));
  });
});
