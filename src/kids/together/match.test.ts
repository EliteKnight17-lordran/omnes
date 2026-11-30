import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { QUESTIONS } from './questions';
import { answer, currentQuestion, startMatch } from './match';

describe('Play together rules', () => {
  it('every question has a valid answer and a Bible reference', () => {
    for (const q of QUESTIONS) {
      expect(q.choices[q.answer], q.q).toBeDefined();
      expect(q.ref).toMatch(/^(Genesis|1 Samuel) \d+:\d+$/);
    }
  });

  it('co-op: a wrong answer keeps the same player and question; the team reaches the goal', () => {
    let s = startMatch('coop', QUESTIONS.length, () => 0.3);
    const first = currentQuestion(s, QUESTIONS);
    s = answer(s, QUESTIONS, (first.answer + 1) % 3);
    expect(s.player).toBe(0);
    expect(currentQuestion(s, QUESTIONS)).toBe(first);
    while (!s.finished) s = answer(s, QUESTIONS, currentQuestion(s, QUESTIONS).answer);
    expect(s.team).toBe(s.goal);
  });

  it('match: players take turns and the match always ends after both have played', () => {
    fc.assert(
      fc.property(fc.array(fc.integer({ min: 0, max: 2 }), { minLength: 20, maxLength: 20 }), (picks) => {
        let s = startMatch('match', QUESTIONS.length, () => 0.5);
        const turns: number[] = [];
        for (const p of picks) {
          if (s.finished) break;
          turns.push(s.player);
          s = answer(s, QUESTIONS, p);
        }
        expect(s.finished).toBe(true);
        expect(turns).toEqual([0, 1, 0, 1, 0, 1, 0, 1]);
        expect(s.scores[0] + s.scores[1]).toBeLessThanOrEqual(8);
      }),
    );
  });
});
