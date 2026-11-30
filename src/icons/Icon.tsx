import type { ReactElement, SVGProps } from 'react';

/**
 * Omnes icon set: simple line icons drawn for this app (24x24, rounded 2px
 * strokes in the current text color). Use these instead of emoji in the UI.
 * Every icon is decorative by default; give the button or link a text label.
 */
export type IconName =
  | 'child'
  | 'adult'
  | 'access'
  | 'tech'
  | 'lesson'
  | 'map'
  | 'steps'
  | 'together'
  | 'games'
  | 'church'
  | 'lamb'
  | 'cross'
  | 'back'
  | 'medal'
  | 'lock'
  | 'book'
  | 'switch'
  | 'garden'
  | 'ark'
  | 'heart'
  | 'scroll'
  | 'play'
  | 'stone'
  | 'sling'
  | 'sun';

const PATHS: Record<IconName, ReactElement> = {
  child: (
    <>
      <circle cx="12" cy="6.5" r="3" />
      <path d="M7 21v-4.5a5 5 0 0 1 10 0V21" />
      <path d="M9.5 13.5 7.5 11M14.5 13.5l2-2.5" />
    </>
  ),
  adult: (
    <>
      <circle cx="12" cy="6" r="3.5" />
      <path d="M5 21v-3a7 7 0 0 1 14 0v3" />
    </>
  ),
  access: (
    <>
      <circle cx="12" cy="4.5" r="2" />
      <path d="M5 8.5h14M12 8.5v5M12 13.5l-3.5 7M12 13.5l3.5 7" />
    </>
  ),
  tech: (
    <>
      <path d="M5 4v16M12 4v16M19 4v16" />
      <circle cx="5" cy="9" r="2" fill="currentColor" />
      <circle cx="12" cy="15" r="2" fill="currentColor" />
      <circle cx="19" cy="7" r="2" fill="currentColor" />
    </>
  ),
  lesson: (
    <>
      <path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  map: (
    <>
      <path d="m3 6 6-2 6 2 6-2v14l-6 2-6-2-6 2z" />
      <path d="M9 4v14M15 6v14" />
    </>
  ),
  steps: (
    <>
      <path d="M8 3c2 0 3 2 3 4.5S10 12 8 12s-3-2-3-4.5S6 3 8 3zM6 15h4v2a2 2 0 0 1-4 0z" />
      <path d="M16 7c2 0 3 2 3 4.5S18 16 16 16s-3-2-3-4.5S14 7 16 7zM14 19h4v.5a2 2 0 0 1-4 0z" />
    </>
  ),
  together: (
    <>
      <circle cx="8" cy="7" r="2.5" />
      <circle cx="16" cy="7" r="2.5" />
      <path d="M3 20v-2.5A4.5 4.5 0 0 1 7.5 13h1a4.5 4.5 0 0 1 3.5 1.7A4.5 4.5 0 0 1 15.5 13h1a4.5 4.5 0 0 1 4.5 4.5V20" />
    </>
  ),
  games: (
    <>
      <path d="M6 8h12a4 4 0 0 1 4 4v1.5a3.5 3.5 0 0 1-6.3 2.1L14.5 14h-5l-1.2 1.6A3.5 3.5 0 0 1 2 13.5V12a4 4 0 0 1 4-4z" />
      <path d="M7 11v3M5.5 12.5h3" />
      <circle cx="16" cy="11.5" r=".8" fill="currentColor" />
      <circle cx="18" cy="13" r=".8" fill="currentColor" />
    </>
  ),
  church: (
    <>
      <path d="M12 2v4M10.5 3.5h3" />
      <path d="m6 11 6-5 6 5" />
      <path d="M7 10v11h10V10" />
      <path d="M10.5 21v-4a1.5 1.5 0 0 1 3 0v4" />
    </>
  ),
  lamb: (
    <>
      <path d="M7 10.5a3 3 0 0 1 3-3 3 3 0 0 1 4 0 3 3 0 0 1 3 3 3 3 0 0 1 0 4 3 3 0 0 1-3 3h-4a3 3 0 0 1-3-3 3 3 0 0 1 0-4z" />
      <path d="M9 17.5V21M15 17.5V21" />
      <circle cx="10.5" cy="12" r=".6" fill="currentColor" />
      <circle cx="13.5" cy="12" r=".6" fill="currentColor" />
    </>
  ),
  cross: <path d="M12 2v20M6 8h12" />,
  back: <path d="M15 5l-7 7 7 7" />,
  medal: (
    <>
      <path d="M8 2l2.5 7M16 2l-2.5 7" />
      <circle cx="12" cy="15" r="6" />
      <path d="m12 12 1 2 2 .3-1.5 1.4.4 2.1L12 16.8l-1.9 1 .4-2.1L9 14.3l2-.3z" />
    </>
  ),
  lock: (
    <>
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </>
  ),
  book: (
    <>
      <path d="M12 6.5C10 5 7 4.5 3 5v14c4-.5 7 0 9 1.5 2-1.5 5-2 9-1.5V5c-4-.5-7 0-9 1.5z" />
      <path d="M12 6.5v14" />
    </>
  ),
  switch: (
    <>
      <path d="M4 8h13l-3-3M20 16H7l3 3" />
    </>
  ),
  garden: (
    <>
      <path d="M12 21v-9" />
      <path d="M12 12c0-4 3-6 7-6 0 4-3 6-7 6zM12 15c0-3-2.5-5-6-5 0 3.5 2.5 5 6 5z" />
      <path d="M5 21h14" />
    </>
  ),
  ark: (
    <>
      <path d="M2 14h20l-3 5H5z" />
      <path d="M6 14V9h12v5M9 9V6h6v3" />
    </>
  ),
  heart: <path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z" />,
  scroll: (
    <>
      <path d="M7 4h11a2 2 0 0 1 2 2v1h-4" />
      <path d="M16 7v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-1h10" />
      <path d="M7 4a2 2 0 0 0-2 2v11M9 9h5M9 12h5" />
    </>
  ),
  play: <path d="M8 5v14l11-7z" />,
  stone: <path d="M5 15c-1-4 2-8 7-8s8 3 7 7-4 5-7 5-6-1-7-4z" />,
  sling: (
    <>
      <circle cx="12" cy="12" r="8" strokeDasharray="3 3" />
      <path d="M12 12 18 6" />
      <circle cx="18.5" cy="5.5" r="2" fill="currentColor" />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </>
  ),
};

export function Icon({ name, size = 28, ...rest }: { name: IconName; size?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {PATHS[name]}
    </svg>
  );
}

/** An icon in a soft rounded square, for tiles and cards. */
export function IconBadge({ name, bg = '#fffaf2', size = 30 }: { name: IconName; bg?: string; size?: number }) {
  return (
    <span
      aria-hidden="true"
      className="inline-grid place-items-center rounded-2xl border-[2.5px] border-ink text-ink"
      style={{ background: bg, width: size + 22, height: size + 22 }}
    >
      <Icon name={name} size={size} />
    </span>
  );
}
