export interface StoneCollectionState {
  /** Ids of stones collected so far (no duplicates). */
  collected: string[];
  /** Number of stones needed to fill the pouch. */
  required: number;
}

/**
 * Collect an object. Distractions and already-collected stones leave the
 * state unchanged (same reference returned).
 */
export function collectStone(
  state: StoneCollectionState,
  objectId: string,
  isDistraction: boolean,
): StoneCollectionState {
  if (isDistraction || state.collected.includes(objectId)) {
    return state;
  }
  return { ...state, collected: [...state.collected, objectId] };
}

/** Number of stones in the pouch. */
export function collectedCount(state: StoneCollectionState): number {
  return state.collected.length;
}

/** True when the pouch holds at least the required number of stones. */
export function isPouchFull(state: StoneCollectionState): boolean {
  return state.collected.length >= state.required;
}
