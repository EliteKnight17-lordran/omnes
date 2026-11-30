import { useCallback, useEffect, useState } from 'react';

/**
 * State that lives in the browser history, so the phone's Back button
 * (and the browser's Back/Forward) moves between screens and scenes instead
 * of leaving the app.
 *
 * Each caller owns one `key` inside `window.history.state`. Setting a value
 * pushes a new history entry; pressing Back restores the previous value.
 *
 * - `mode: 'merge'` keeps other keys in the entry (use for nested state, such
 *   as the scene index inside a story).
 * - `mode: 'reset'` drops other keys (use for top-level screens, so a new story
 *   never inherits an old story's scene index).
 *
 * The URL is never changed, so hash routes used elsewhere keep working.
 */
export function useHistoryState<T>(
  key: string,
  initial: T,
  mode: 'merge' | 'reset' = 'merge',
): [T, (value: T) => void] {
  const [value, setValue] = useState<T>(() => readKey<T>(key) ?? initial);

  useEffect(() => {
    // Make sure the current entry carries our value, so Back can return to it.
    if (readKey<T>(key) === undefined) writeEntry(key, value, 'merge', 'replace');

    const onPopState = () => setValue(readKey<T>(key) ?? initial);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
    // `initial` is a fallback only; re-subscribing when it changes is not needed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const set = useCallback(
    (next: T) => {
      setValue(next);
      writeEntry(key, next, mode, 'push');
    },
    [key, mode],
  );

  return [value, set];
}

function readKey<T>(key: string): T | undefined {
  const state: unknown = window.history.state;
  if (state && typeof state === 'object' && key in state) {
    return (state as Record<string, T>)[key];
  }
  return undefined;
}

function writeEntry(key: string, value: unknown, mode: 'merge' | 'reset', how: 'push' | 'replace') {
  const current: unknown = window.history.state;
  const base = mode === 'merge' && current && typeof current === 'object' ? current : {};
  const entry = { ...base, [key]: value };
  if (how === 'push') window.history.pushState(entry, '');
  else window.history.replaceState(entry, '');
}
