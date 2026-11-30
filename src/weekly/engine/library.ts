import type { KeyValueStore } from "./progress";
import type { Week } from "./types";
import { validateWeek } from "./validate";

/**
 * Weeks a child has opened from a class link are kept on the device, so the link only has to be
 * opened once and the game works offline afterwards.
 */
const KEY = "omnes.weeks";

export function savedWeeks(store: KeyValueStore): Week[] {
  try {
    const raw = JSON.parse(store.getItem(KEY) || "[]") as unknown[];
    return raw.flatMap((w) => {
      const r = validateWeek(w, { requireApproval: true });
      return r.ok ? [r.week] : [];
    });
  } catch {
    return [];
  }
}

export function saveWeek(store: KeyValueStore, week: Week): void {
  const others = savedWeeks(store).filter((w) => w.id !== week.id);
  try {
    store.setItem(KEY, JSON.stringify([week, ...others].slice(0, 12)));
  } catch {
    /* storage blocked: the child can still play from the link */
  }
}

export const findWeek = (weeks: Week[], id: string) => weeks.find((w) => w.id === id);
