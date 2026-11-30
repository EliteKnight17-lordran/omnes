import { describe, expect, it } from 'vitest';
import { AIM_HALF_WIDTH, FULL_SPIN, TARGET_ANGLE, isAimOnTarget, isPerfectRelease, spinTurns } from './sling';

describe('sling turns and perfect release', () => {
  it('counts whole turns only', () => {
    expect(spinTurns(0)).toBe(0);
    expect(spinTurns(FULL_SPIN * 0.99)).toBe(0);
    expect(spinTurns(FULL_SPIN * 2.5)).toBe(2);
  });

  it('a perfect release is always on target, but not every hit is perfect', () => {
    expect(isPerfectRelease(TARGET_ANGLE)).toBe(true);
    const edge = TARGET_ANGLE + AIM_HALF_WIDTH * 0.9;
    expect(isAimOnTarget(edge, false)).toBe(true);
    expect(isPerfectRelease(edge)).toBe(false);
    for (let a = -Math.PI; a < Math.PI; a += 0.01) {
      if (isPerfectRelease(a)) expect(isAimOnTarget(a, false)).toBe(true);
    }
  });
});
