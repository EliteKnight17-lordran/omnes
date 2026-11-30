import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';

export type Announce = (message: string) => void;

const noop: Announce = () => {};
const AnnounceContext = createContext<Announce>(noop);

/** Returns the `announce` function. Safe (no-op) outside a provider. */
export function useAnnounce(): Announce {
  return useContext(AnnounceContext);
}

/**
 * Hosts one shared polite ARIA live region and exposes `announce` to children
 * (Requirement 12.4). Repeated identical messages are still re-announced.
 */
export function LiveRegionProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState('');
  const toggle = useRef(false);

  const announce = useCallback<Announce>((text) => {
    // Clear then set, and alternate a trailing space so identical text re-announces.
    toggle.current = !toggle.current;
    setMessage(text + (toggle.current ? '' : '\u00A0'));
  }, []);

  const value = useMemo(() => announce, [announce]);

  return (
    <AnnounceContext.Provider value={value}>
      {children}
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        data-testid="live-region"
        className="sr-only"
      >
        {message}
      </div>
    </AnnounceContext.Provider>
  );
}
