import { useId } from 'react';

/**
 * A round, shaded sheep drawn in SVG: fluffy wool with soft light and shadow,
 * a ground shadow, and little legs, so it reads as 3D instead of a flat emoji.
 * Decorative: the button around it carries the label.
 */
export function Sheep3D({ size = 56, flip = false }: { size?: number; flip?: boolean }) {
  const id = useId().replace(/:/g, '');
  const wool = `wool-${id}`;
  const face = `face-${id}`;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      aria-hidden="true"
      focusable="false"
      style={{ transform: flip ? 'scaleX(-1)' : undefined, overflow: 'visible' }}
    >
      <defs>
        <radialGradient id={wool} cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="60%" stopColor="#f1ece4" />
          <stop offset="100%" stopColor="#c9bfb1" />
        </radialGradient>
        <radialGradient id={face} cx="40%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#5b4a3d" />
          <stop offset="100%" stopColor="#2a2119" />
        </radialGradient>
      </defs>
      <ellipse cx="32" cy="57" rx="20" ry="4" fill="rgba(42,33,25,0.22)" />
      <rect x="20" y="42" width="5" height="12" rx="2.5" fill="#2a2119" />
      <rect x="38" y="42" width="5" height="12" rx="2.5" fill="#2a2119" />
      {[
        [18, 30, 11],
        [28, 24, 12],
        [40, 26, 11],
        [46, 36, 10],
        [32, 38, 13],
        [20, 40, 10],
      ].map(([cx, cy, r], i) => (
        <circle key={i} cx={cx} cy={cy} r={r} fill={`url(#${wool})`} stroke="#2a2119" strokeWidth="1.6" />
      ))}
      <circle cx="32" cy="32" r="13" fill={`url(#${wool})`} />
      <ellipse cx="51" cy="30" rx="8.5" ry="10" fill={`url(#${face})`} stroke="#2a2119" strokeWidth="1.6" />
      <ellipse cx="45" cy="23" rx="4" ry="2.2" fill="#2a2119" transform="rotate(-25 45 23)" />
      <circle cx="53.5" cy="28" r="1.8" fill="#fff" />
      <circle cx="54" cy="28.3" r="0.9" fill="#2a2119" />
      <circle cx="49" cy="20.5" r="3.6" fill={`url(#${wool})`} stroke="#2a2119" strokeWidth="1.2" />
    </svg>
  );
}
