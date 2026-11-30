/**
 * Tap_Reveal rules: each tap reveals the next item, in order, until all are shown.
 * Pure functions so the rules are easy to test and debug.
 */
export interface RevealState {
  /** How many items are visible (0 = nothing yet). */
  revealed: number;
  /** Total items in this scene. */
  total: number;
}

export function startReveal(total: number): RevealState {
  return { revealed: 0, total };
}

/** Reveal one more item. Once everything is shown the same state is returned. */
export function revealNext(state: RevealState): RevealState {
  if (state.revealed >= state.total) return state;
  return { ...state, revealed: state.revealed + 1 };
}

export function isRevealComplete(state: RevealState): boolean {
  return state.revealed >= state.total;
}
