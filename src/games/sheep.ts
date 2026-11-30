export interface SheepState {
  id: string;
  inFlock: boolean;
}

/**
 * Marks only the sheep with `sheepId` as in the flock. All other sheep keep
 * their state. An unknown id leaves the list unchanged. Never mutates input.
 * A sheep released outside the flock simply is not passed to this function,
 * so it stays `inFlock: false` and is shown back in the field.
 */
export function placeInFlock(sheep: SheepState[], sheepId: string): SheepState[] {
  return sheep.map((s) => (s.id === sheepId && !s.inFlock ? { ...s, inFlock: true } : s));
}

/** True when every sheep is in the flock. */
export function isFlockComplete(sheep: SheepState[]): boolean {
  return sheep.every((s) => s.inFlock);
}

/** Number of sheep currently in the flock (shown as "x of n"). */
export function flockCount(sheep: SheepState[]): number {
  return sheep.filter((s) => s.inFlock).length;
}
