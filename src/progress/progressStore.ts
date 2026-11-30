import {
  PROGRESS_STORAGE_KEY,
  awardBadge as awardBadgePure,
  deserializeProgress,
  emptyProgress,
  serializeProgress,
  type ProgressRecord,
} from './progress';

export interface ProgressStore {
  /** Defensive read. Never throws. */
  load(): ProgressRecord;
  awardBadge(storyId: string): ProgressRecord;
  setSoundOn(on: boolean): ProgressRecord;
}

/** Minimal storage surface so tests can inject a fake or failing storage. */
export type StorageLike = Pick<Storage, 'getItem' | 'setItem'>;

function defaultStorage(): StorageLike | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    // Accessing localStorage can itself throw (e.g. blocked by browser settings).
    return null;
  }
}

/**
 * Wraps localStorage with try/catch. If a write fails, the in-memory cache stays
 * authoritative for the rest of the session so the game keeps behaving correctly.
 */
export function createProgressStore(
  getStorage: () => StorageLike | null = defaultStorage,
): ProgressStore {
  let cache: ProgressRecord | null = null;
  let writeFailed = false;

  function persist(record: ProgressRecord): void {
    cache = record;
    try {
      const storage = getStorage();
      if (!storage) throw new Error('storage unavailable');
      storage.setItem(PROGRESS_STORAGE_KEY, serializeProgress(record));
      writeFailed = false;
    } catch {
      writeFailed = true;
    }
  }

  function load(): ProgressRecord {
    if (writeFailed && cache) return cache;
    try {
      const storage = getStorage();
      if (!storage) throw new Error('storage unavailable');
      cache = deserializeProgress(storage.getItem(PROGRESS_STORAGE_KEY));
      return cache;
    } catch {
      return cache ?? emptyProgress();
    }
  }

  return {
    load,
    awardBadge(storyId) {
      const next = awardBadgePure(load(), storyId);
      persist(next);
      return next;
    },
    setSoundOn(on) {
      const next = { ...load(), soundOn: on };
      persist(next);
      return next;
    },
  };
}

export const progressStore: ProgressStore = createProgressStore();
