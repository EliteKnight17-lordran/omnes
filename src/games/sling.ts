export interface ThrowResult {
  hit: boolean;
}

/** Number of consecutive misses that triggers a wider target. */
export const MISSES_TO_WIDEN = 3;

/**
 * Append a throw to the history. There is no attempt limit, so a throw is
 * always possible afterwards.
 */
export function recordThrow(history: ThrowResult[], hit: boolean): ThrowResult[] {
  return [...history, { hit }];
}

/** True iff the three most recent throws are all misses. */
export function shouldWidenTarget(history: ThrowResult[]): boolean {
  if (history.length < MISSES_TO_WIDEN) return false;
  return history.slice(-MISSES_TO_WIDEN).every((t) => !t.hit);
}

/**
 * Hit test: the aim position (0..1 along the track) lands within the target
 * zone centered at `targetCenter` with total width `targetWidth`.
 */
export function isHit(aim: number, targetCenter: number, targetWidth: number): boolean {
  return Math.abs(aim - targetCenter) <= targetWidth / 2;
}

/** The scene is complete once any throw has hit. */
export function isSlingComplete(history: ThrowResult[]): boolean {
  return history.some((t) => t.hit);
}
