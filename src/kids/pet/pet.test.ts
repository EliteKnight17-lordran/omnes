import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { ACHIEVEMENTS, PET_KINDS, emptyPet, recordWin, stageFor, type PetKind } from './pet';

const day = (d: number) => new Date(2026, 10, d, 10);

describe('pet lamb', () => {
  it('streak grows on days in a row and restarts after a gap, never losing wins or best streak', () => {
    let s = emptyPet();
    s = recordWin(s, day(1));
    s = recordWin(s, day(1));
    s = recordWin(s, day(2));
    s = recordWin(s, day(3));
    expect(s).toMatchObject({ wins: 4, streak: 3, bestStreak: 3 });
    s = recordWin(s, day(6));
    expect(s).toMatchObject({ wins: 5, streak: 1, bestStreak: 3 });
    expect(ACHIEVEMENTS.find((a) => a.id === 'streak3')!.earned(s)).toBe(true);
  });

  it('the lamb never shrinks as wins go up', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 200 }), (w) => {
        expect(stageFor(w + 1).index).toBeGreaterThanOrEqual(stageFor(w).index);
      }),
    );
  });

  it('every animal grows through six named stages and keeps its kind on a win', () => {
    for (const k of Object.keys(PET_KINDS) as PetKind[]) {
      const names = new Set([0, 3, 6, 9, 12, 15].map((w) => stageFor(w, k).name));
      expect(names.size).toBe(6);
      expect(recordWin({ ...emptyPet(), kind: k }, day(1)).kind).toBe(k);
    }
  });
});
