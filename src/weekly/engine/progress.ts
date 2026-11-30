import { DAY_IDS, type DayId, type Week } from "./types";

/**
 * Progress lives only on this device (no accounts, no server). The store is injected so the
 * logic is testable without a browser; the app passes `localStorage`.
 */
export type KeyValueStore = Pick<Storage, "getItem" | "setItem">;

export type Progress = {
  done: DayId[];
  /** Days where a parent tapped the heart: "we talked about it". */
  talked: DayId[];
  sundayDone: boolean;
};

const empty = (): Progress => ({ done: [], talked: [], sundayDone: false });
const key = (weekId: string) => `omnes.progress.${weekId}`;

export function loadProgress(store: KeyValueStore, weekId: string): Progress {
  try {
    const raw = store.getItem(key(weekId));
    if (!raw) return empty();
    const p = JSON.parse(raw) as Partial<Progress>;
    const days = (v: unknown) => (Array.isArray(v) ? v.filter((d): d is DayId => DAY_IDS.includes(d)) : []);
    return { done: days(p.done), talked: days(p.talked), sundayDone: p.sundayDone === true };
  } catch {
    return empty();
  }
}

function save(store: KeyValueStore, weekId: string, p: Progress): Progress {
  try {
    store.setItem(key(weekId), JSON.stringify(p));
  } catch {
    /* storage full or blocked: progress just won't persist */
  }
  return p;
}

const add = (list: DayId[], d: DayId) => (list.includes(d) ? list : [...list, d]);

export const completeDay = (store: KeyValueStore, weekId: string, day: DayId) => {
  const p = loadProgress(store, weekId);
  return save(store, weekId, { ...p, done: add(p.done, day) });
};

export const markTalked = (store: KeyValueStore, weekId: string, day: DayId) => {
  const p = loadProgress(store, weekId);
  return save(store, weekId, { ...p, talked: add(p.talked, day) });
};

/** A day opens once the day before it is done. Missing a calendar day is never punished. */
export const isUnlocked = (p: Progress, day: DayId): boolean => {
  const i = DAY_IDS.indexOf(day);
  return i === 0 || p.done.includes(DAY_IDS[i - 1]);
};

/** On Sunday the teacher says the code aloud; the right code shows the week's badge. */
export function tryUnlockSunday(store: KeyValueStore, week: Week, code: string): boolean {
  if (code.trim() !== week.sundayCode) return false;
  const p = loadProgress(store, week.id);
  save(store, week.id, { ...p, sundayDone: true });
  return true;
}
