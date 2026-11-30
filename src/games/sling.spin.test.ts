import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import {
  AIM_HALF_WIDTH,
  FULL_SPIN,
  TARGET_ANGLE,
  addSpin,
  angleDelta,
  angleOf,
  isAimOnTarget,
  spinPower,
} from './sling';

describe('spin-and-throw sling rules', () => {
  it('straight up from David is the target angle', () => {
    expect(angleOf(0, -10)).toBeCloseTo(TARGET_ANGLE);
    expect(isAimOnTarget(angleOf(0, -10), false)).toBe(true);
  });

  it('releasing sideways or downward misses, at normal width', () => {
    expect(isAimOnTarget(angleOf(10, 0), false)).toBe(false);
    expect(isAimOnTarget(angleOf(0, 10), false)).toBe(false);
  });

  it('the widened cone accepts throws the normal cone rejects', () => {
    const a = TARGET_ANGLE + AIM_HALF_WIDTH * 1.5;
    expect(isAimOnTarget(a, false)).toBe(false);
    expect(isAimOnTarget(a, true)).toBe(true);
  });

  it('angleDelta always lands in -PI..PI', () => {
    fc.assert(
      fc.property(fc.double({ min: -20, max: 20, noNaN: true }), fc.double({ min: -20, max: 20, noNaN: true }), (a, b) => {
        const d = angleDelta(a, b);
        expect(d).toBeGreaterThanOrEqual(-Math.PI - 1e-9);
        expect(d).toBeLessThanOrEqual(Math.PI + 1e-9);
      }),
    );
  });

  it('spin only grows, and a full circle in small steps is full power', () => {
    let spun = 0;
    let prev = 0;
    for (let i = 1; i <= 36; i++) {
      const next = angleDelta(i * (FULL_SPIN / 36), 0);
      const grown = addSpin(spun, prev, next);
      expect(grown).toBeGreaterThanOrEqual(spun);
      spun = grown;
      prev = next;
    }
    expect(spinPower(spun)).toBeCloseTo(1);
    expect(spinPower(0)).toBe(0);
    expect(spinPower(100)).toBe(1);
  });
});
