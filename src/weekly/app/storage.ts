import type { KeyValueStore } from "../engine";

/** localStorage when available; an in-memory fallback in private mode or when storage is blocked. */
const memory = new Map<string, string>();
export const storage: KeyValueStore = {
  getItem: (k) => {
    try {
      return window.localStorage.getItem(k);
    } catch {
      return memory.get(k) ?? null;
    }
  },
  setItem: (k, v) => {
    try {
      window.localStorage.setItem(k, v);
    } catch {
      memory.set(k, v);
    }
  },
};
