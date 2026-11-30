import { afterEach, describe, expect, it } from 'vitest';
import { findStartStory, isUnlocked } from './unlock';
import { UNLOCK_ALL_KEY, loadUnlockAll, saveUnlockAll } from './unlockAll';
import { emptyProgress } from './progress';

const index = [
  { id: 'a', file: 'a.json' },
  { id: 'b', file: 'b.json' },
  { id: 'c', file: 'c.json' },
];

describe('unlock all (testing switch)', () => {
  afterEach(() => localStorage.removeItem(UNLOCK_ALL_KEY));

  it('opens every known story without faking badges', () => {
    const p = emptyProgress();
    expect(isUnlocked('c', index, p)).toBe(false);
    expect(isUnlocked('c', index, p, true)).toBe(true);
    expect(isUnlocked('zzz', index, p, true)).toBe(false);
    expect(p.badges).toHaveLength(0);
  });

  it('Start Adventure still begins at the first story without a badge', () => {
    const p = { ...emptyProgress(), badges: [{ storyId: 'a', completedAt: '2026-11-30' }] };
    expect(findStartStory(index, p, true)?.id).toBe('b');
  });

  it('is remembered on the device and can be turned off', () => {
    expect(loadUnlockAll()).toBe(false);
    saveUnlockAll(true);
    expect(loadUnlockAll()).toBe(true);
    saveUnlockAll(false);
    expect(loadUnlockAll()).toBe(false);
  });
});
