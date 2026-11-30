import { describe, expect, it } from 'vitest';
import { DAILY_VERSES, LEVELS, levelFor, verseForDay } from './daily';

describe('daily verse and levels', () => {
  it('keeps the same verse all day and changes the next day', () => {
    const a = verseForDay(new Date(2026, 10, 30, 8));
    expect(verseForDay(new Date(2026, 10, 30, 21))).toBe(a);
    expect(verseForDay(new Date(2026, 11, 1, 8))).not.toBe(a);
    expect(DAILY_VERSES).toContain(a);
  });

  it('levels go up with stories finished and stop at the top', () => {
    expect(levelFor(0)).toMatchObject({ level: 1, name: 'Little Lamb' });
    expect(levelFor(2).level).toBe(3);
    expect(levelFor(99)).toMatchObject({ level: LEVELS.length, next: null });
  });
});
