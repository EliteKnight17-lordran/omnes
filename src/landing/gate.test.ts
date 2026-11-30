import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { isGateAnswer, makeGateQuestion } from './gate';

describe('grown-up check', () => {
  it('always has four different choices with exactly one right answer', () => {
    fc.assert(
      fc.property(fc.array(fc.double({ min: 0, max: 0.9999, noNaN: true }), { minLength: 20, maxLength: 20 }), (rs) => {
        let i = 0;
        const q = makeGateQuestion(() => rs[i++ % rs.length]);
        expect(q.answer).toBe(q.a * q.b);
        expect(new Set(q.choices).size).toBe(4);
        expect(q.choices.filter((c) => isGateAnswer(q, c))).toHaveLength(1);
        expect(q.a).toBeGreaterThanOrEqual(6);
        expect(q.b).toBeLessThanOrEqual(9);
      }),
    );
  });
});
