/**
 * "Unlock all stories" for teachers and testers. Kept apart from the progress
 * record (no badges are faked), on this device only. Never throws.
 */
export const UNLOCK_ALL_KEY = 'bible-story-quest:unlock-all';

export function loadUnlockAll(): boolean {
  try {
    return typeof localStorage !== 'undefined' && localStorage.getItem(UNLOCK_ALL_KEY) === '1';
  } catch {
    return false;
  }
}

export function saveUnlockAll(on: boolean): void {
  try {
    if (on) localStorage.setItem(UNLOCK_ALL_KEY, '1');
    else localStorage.removeItem(UNLOCK_ALL_KEY);
  } catch {
    // Storage blocked: the switch still works until the page reloads.
  }
}
