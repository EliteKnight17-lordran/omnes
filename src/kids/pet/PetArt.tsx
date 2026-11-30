import { Sheep3D } from '../Sheep3D';
import type { PetKind } from './pet';

const INK = '#2a2119';

/** One drawing per pet, simple round shapes so they read well on a small phone. */
export function PetArt({ kind, size }: { kind: PetKind; size: number }) {
  if (kind === 'sheep') return <Sheep3D size={size} />;
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" focusable="false" style={{ overflow: 'visible' }}>
      <ellipse cx="32" cy="60" rx="20" ry="3" fill={INK} opacity="0.15" />
      {kind === 'donkey' && <Donkey />}
      {kind === 'whale' && <Whale />}
      {kind === 'goat' && <Goat />}
      {kind === 'snake' && <Snake />}
    </svg>
  );
}

const Eye = ({ x, y }: { x: number; y: number }) => (
  <>
    <circle cx={x} cy={y} r="2.2" fill={INK} />
    <circle cx={x + 0.7} cy={y - 0.7} r="0.7" fill="#fff" />
  </>
);

function Donkey() {
  return (
    <g stroke={INK} strokeWidth="1.6">
      <rect x="18" y="46" width="5" height="12" rx="2" fill="#8d8a86" />
      <rect x="38" y="46" width="5" height="12" rx="2" fill="#8d8a86" />
      <ellipse cx="30" cy="42" rx="17" ry="11" fill="#a8a49f" />
      <path d="M20 10 L24 26 L28 12 Z" fill="#a8a49f" />
      <path d="M36 10 L34 26 L42 14 Z" fill="#a8a49f" />
      <ellipse cx="34" cy="28" rx="11" ry="12" fill="#a8a49f" />
      <ellipse cx="38" cy="36" rx="8" ry="6" fill="#e6ddd2" />
      <circle cx="36" cy="37" r="1" fill={INK} stroke="none" />
      <circle cx="41" cy="37" r="1" fill={INK} stroke="none" />
      <path d="M26 16 Q30 12 34 18" fill="none" strokeWidth="3" stroke="#5a554f" />
      <Eye x={30} y={26} />
      <Eye x={39} y={26} />
    </g>
  );
}

function Whale() {
  return (
    <g stroke={INK} strokeWidth="1.6">
      <path d="M6 40 C6 22 44 18 52 36 L62 28 L60 44 L52 42 C44 58 6 58 6 40 Z" fill="#5d8fc4" />
      <path d="M10 44 C20 54 40 54 48 44 C38 50 18 50 10 44 Z" fill="#dbe9f6" />
      <path d="M20 22 Q18 12 14 10 M20 22 Q22 12 26 10" fill="none" stroke="#7fb4e6" strokeWidth="2" strokeLinecap="round" />
      <Eye x={18} y={36} />
      <path d="M12 42 Q16 45 20 42" fill="none" strokeLinecap="round" />
    </g>
  );
}

function Goat() {
  return (
    <g stroke={INK} strokeWidth="1.6">
      <rect x="19" y="46" width="5" height="12" rx="2" fill="#d9cbb5" />
      <rect x="38" y="46" width="5" height="12" rx="2" fill="#d9cbb5" />
      <ellipse cx="30" cy="42" rx="16" ry="10" fill="#f2ebe0" />
      <path d="M26 16 Q20 6 14 10 Q20 10 24 20 Z" fill="#b08a5a" />
      <path d="M38 16 Q44 6 50 10 Q44 10 40 20 Z" fill="#b08a5a" />
      <ellipse cx="32" cy="28" rx="11" ry="12" fill="#f2ebe0" />
      <path d="M28 38 L32 48 L36 38 Z" fill="#d9cbb5" />
      <Eye x={27} y={26} />
      <Eye x={37} y={26} />
      <path d="M29 34 Q32 36 35 34" fill="none" strokeLinecap="round" />
    </g>
  );
}

function Snake() {
  return (
    <g stroke={INK} strokeWidth="1.6">
      <path
        d="M10 52 C10 42 30 46 30 38 C30 30 14 34 14 26 C14 16 34 18 40 22"
        fill="none"
        stroke="#3f8f4f"
        strokeWidth="9"
        strokeLinecap="round"
      />
      <path
        d="M10 52 C10 42 30 46 30 38 C30 30 14 34 14 26 C14 16 34 18 40 22"
        fill="none"
        stroke="#9fd18a"
        strokeWidth="3"
        strokeDasharray="2 5"
        strokeLinecap="round"
      />
      <ellipse cx="46" cy="22" rx="10" ry="8" fill="#3f8f4f" />
      <Eye x={44} y={19} />
      <Eye x={51} y={19} />
      <path d="M45 26 Q48 28 51 26" fill="none" strokeLinecap="round" />
      <path d="M56 24 L60 23 M60 23 L62 21 M60 23 L62 25" stroke="#c0392b" strokeWidth="1.2" fill="none" />
    </g>
  );
}

/** A speckled egg, with a crack while it hatches. */
export function Egg({ size, cracked = false, color = '#fff4dc' }: { size: number; cracked?: boolean; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <path d="M32 4 C48 4 56 30 56 42 C56 54 46 62 32 62 C18 62 8 54 8 42 C8 30 16 4 32 4 Z" fill={color} stroke={INK} strokeWidth="2" />
      <circle cx="24" cy="24" r="3" fill={INK} opacity="0.12" />
      <circle cx="40" cy="36" r="4" fill={INK} opacity="0.12" />
      <circle cx="28" cy="48" r="2.5" fill={INK} opacity="0.12" />
      {cracked && <path d="M12 36 L20 32 L26 38 L32 30 L38 38 L44 32 L52 36" fill="none" stroke={INK} strokeWidth="2" strokeLinejoin="round" />}
    </svg>
  );
}
