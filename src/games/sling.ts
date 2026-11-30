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

// ---- Spin-and-throw sling (finger spins the sling, letting go throws) ----

/** Goliath stands straight up from David: -90 degrees in screen coordinates. */
export const TARGET_ANGLE = -Math.PI / 2;
/** Half-width of the aiming cone around Goliath, normal and widened (radians). */
export const AIM_HALF_WIDTH = Math.PI / 7;
export const WIDE_AIM_HALF_WIDTH = Math.PI / 3.5;
/** One full turn of the sling is enough power to throw. */
export const FULL_SPIN = 2 * Math.PI;

/** Angle of a point (dx, dy) from the center, in radians (-PI..PI, y grows downward). */
export function angleOf(dx: number, dy: number): number {
  return Math.atan2(dy, dx);
}

/** Smallest signed difference a - b, wrapped to -PI..PI. */
export function angleDelta(a: number, b: number): number {
  let d = a - b;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  return d;
}

/** Add one finger movement to the total spin (absolute radians turned, either direction). */
export function addSpin(spun: number, from: number, to: number): number {
  return spun + Math.abs(angleDelta(to, from));
}

/** Power from 0 to 1: a full turn is full power. */
export function spinPower(spun: number): number {
  return Math.max(0, Math.min(1, spun / FULL_SPIN));
}

/** True when a release at `angle` sends the stone toward Goliath. */
export function isAimOnTarget(angle: number, widened: boolean): boolean {
  const half = widened ? WIDE_AIM_HALF_WIDTH : AIM_HALF_WIDTH;
  return Math.abs(angleDelta(angle, TARGET_ANGLE)) <= half;
}

/** Whole turns spun so far. Each turn makes the sling faster and louder, like a hammer throw. */
export function spinTurns(spun: number): number {
  return Math.max(0, Math.floor(spun / FULL_SPIN));
}

/** A "Perfect!" release lands in the middle half of the golden zone. */
export function isPerfectRelease(angle: number): boolean {
  return Math.abs(angleDelta(TARGET_ANGLE, angle)) <= AIM_HALF_WIDTH / 2;
}
