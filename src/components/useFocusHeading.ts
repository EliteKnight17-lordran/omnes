import { useEffect, useRef } from 'react';

/**
 * Moves keyboard focus to the main heading when a screen or Scene appears
 * (Requirement 11.4). Attach the returned ref to the heading element.
 * Pass a `key` (e.g. the scene index) to refocus when the Scene changes.
 */
export function useFocusHeading<T extends HTMLElement = HTMLHeadingElement>(
  key?: string | number,
) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: false });
  }, [key]);
  return ref;
}
