import type { Question } from './questions';

/**
 * Play together on one phone, passed between two players. No names, no chat:
 * players are "Team 1" and "Team 2" (class teams in Sunday school). Pure rules, no React.
 *
 * - coop: the team fills the ark together. A wrong answer is a hint and the
 *   same player tries again; a right answer adds one animal. Done at `goal`.
 * - match: a friendly match. Each player answers `perPlayer` questions in turn.
 *   A wrong answer shows the right one and play moves on. Everyone is cheered at the end.
 */
export type Mode = 'coop' | 'match';

export interface MatchState {
  mode: Mode;
  /** Question indexes in play order. */
  order: number[];
  /** Position in `order`. */
  at: number;
  /** Whose turn: 0 or 1. */
  player: 0 | 1;
  scores: [number, number];
  team: number;
  goal: number;
  perPlayer: number;
  last: null | { right: boolean; answer: number; player: 0 | 1 };
  finished: boolean;
}

export function shuffled(n: number, random: () => number = Math.random): number[] {
  const a = Array.from({ length: n }, (_, i) => i);
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function startMatch(mode: Mode, questionCount: number, random: () => number = Math.random): MatchState {
  return {
    mode,
    order: shuffled(questionCount, random),
    at: 0,
    player: 0,
    scores: [0, 0],
    team: 0,
    goal: Math.min(6, questionCount),
    perPlayer: Math.min(4, Math.floor(questionCount / 2)),
    last: null,
    finished: false,
  };
}

export const currentQuestion = (s: MatchState, questions: Question[]) => questions[s.order[s.at % s.order.length]];

export function answer(s: MatchState, questions: Question[], choice: number): MatchState {
  if (s.finished) return s;
  const q = currentQuestion(s, questions);
  const right = choice === q.answer;
  const last = { right, answer: q.answer, player: s.player };
  const other = (s.player === 0 ? 1 : 0) as 0 | 1;

  if (s.mode === 'coop') {
    if (!right) return { ...s, last }; // same player, same question: try again
    const team = s.team + 1;
    return { ...s, team, at: s.at + 1, player: other, last, finished: team >= s.goal };
  }

  const scores: [number, number] = [...s.scores];
  if (right) scores[s.player] += 1;
  const at = s.at + 1;
  return { ...s, scores, at, player: other, last, finished: at >= s.perPlayer * 2 };
}
