import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { createProgressStore, type StorageLike } from './progressStore';
import { serializeProgress, type ProgressRecord } from './progress';
import { PROGRESS_STORAGE_KEY } from './progress';

function memoryStorage(): StorageLike {
  const data = new Map<string, string>();
  return {
    getItem: (k) => (data.has(k) ? (data.get(k) as string) : null),
    setItem: (k, v) => {
      data.set(k, v);
    },
  };
}

const progressArb: fc.Arbitrary<ProgressRecord> = fc.record({
  badges: fc.uniqueArray(
    fc.record({
      storyId: fc.string({ minLength: 1, maxLength: 12 }),
      completedAt: fc.date({ noInvalidDate: true }).map((d) => d.toISOString()),
    }),
    { selector: (b) => b.storyId, maxLength: 5 },
  ),
  soundOn: fc.boolean(),
});

describe('progressStore sound toggle', () => {
  /**
   * Feature: bible-story-quest, Property 22: Toggling sound flips and persists the setting
   * **Validates: Requirements 13.3**
   */
  it('Property 22: toggling flips soundOn and persists it for later loads', () => {
    fc.assert(
      fc.property(progressArb, (initial) => {
        const storage = memoryStorage();
        storage.setItem(PROGRESS_STORAGE_KEY, serializeProgress(initial));
        const store = createProgressStore(() => storage);

        const current = store.load().soundOn;
        expect(current).toBe(initial.soundOn);

        const returned = store.setSoundOn(!current);
        expect(returned.soundOn).toBe(!current);
        expect(store.load().soundOn).toBe(!current);
        // Badges are untouched by the toggle.
        expect(store.load().badges).toEqual(initial.badges);

        // A fresh store over the same storage (simulating a restart) restores the setting.
        expect(createProgressStore(() => storage).load().soundOn).toBe(!current);

        // Toggling again flips back.
        expect(store.setSoundOn(current).soundOn).toBe(current);
        expect(createProgressStore(() => storage).load().soundOn).toBe(current);
      }),
      { numRuns: 100 },
    );
  });

  it('defaults to sound off when nothing is stored', () => {
    expect(createProgressStore(() => memoryStorage()).load().soundOn).toBe(false);
  });
});
