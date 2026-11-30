/**
 * Grown-up check for the Adults, Tech team and Accessibility sections.
 * A times-table question most young children can't answer yet. Nothing is
 * stored and nothing about the person is asked (no birthday, no age).
 */
export interface GateQuestion {
  a: number;
  b: number;
  answer: number;
  /** Four choices, one of them right, in a shuffled order. */
  choices: number[];
}

export function makeGateQuestion(random: () => number = Math.random): GateQuestion {
  const pick = (lo: number, hi: number) => lo + Math.floor(random() * (hi - lo + 1));
  const a = pick(6, 9);
  const b = pick(6, 9);
  const answer = a * b;
  const wrong = new Set<number>();
  for (const d of [a, -a, b, -b, 1, -1, 10]) {
    if (wrong.size === 3) break;
    const w = answer + d;
    if (w > 0 && w !== answer) wrong.add(w);
  }
  const choices = [answer, ...wrong];
  // Fisher-Yates with the same random source, so tests can fix the order.
  for (let i = choices.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [choices[i], choices[j]] = [choices[j], choices[i]];
  }
  return { a, b, answer, choices };
}

export const isGateAnswer = (q: GateQuestion, choice: number) => choice === q.answer;
