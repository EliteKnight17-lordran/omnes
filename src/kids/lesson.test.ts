import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { pickLesson } from './lesson';

const s = (id: string) => ({ id });

describe('pickLesson', () => {
  it('picks one of the stories, and not the last one when there is another', () => {
    fc.assert(
      fc.property(fc.double({ min: 0, max: 0.9999, noNaN: true }), (r) => {
        const stories = [s('david'), s('creation'), s('noah')];
        const picked = pickLesson(stories, 'david', () => r)!;
        expect(stories).toContainEqual(picked);
        expect(picked.id).not.toBe('david');
      }),
    );
  });

  it('with one story, picks it even if it was last', () => {
    expect(pickLesson([s('david')], 'david')?.id).toBe('david');
  });

  it('with no stories, picks nothing', () => {
    expect(pickLesson([], null)).toBeUndefined();
  });
});
