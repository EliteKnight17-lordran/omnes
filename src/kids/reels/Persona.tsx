import { motion } from 'framer-motion';

/**
 * How a Bible speaker looks when they talk in front of a reel. Simple shapes,
 * drawn with SVG, so it stays small and works offline.
 * God is never drawn as a person: He shows as light that pulses with the voice.
 */
export interface Look {
  kind: 'person' | 'light';
  skin?: string;
  hair?: string;
  beard?: 'none' | 'short' | 'long';
  beardColor?: string;
  robe?: string;
  sash?: string;
  /** Head cloth colour, if they wear one. */
  headcloth?: string;
  halo?: boolean;
  wings?: boolean;
}

const INK = '#2a2119';

/**
 * A talking persona. While `talking`, the mouth opens and closes and the head
 * nods a little; the eyes blink every few seconds. Reduced motion keeps it still.
 */
export function Persona({ look, talking, reduced, size = 200 }: { look: Look; talking: boolean; reduced: boolean; size?: number }) {
  const move = !reduced;
  if (look.kind === 'light') return <Light talking={talking && move} size={size} />;

  const skin = look.skin ?? '#d9a273';
  const hair = look.hair ?? '#4a2e1a';
  const beardColor = look.beardColor ?? hair;
  const robe = look.robe ?? '#c9b48a';

  return (
    <svg width={size} height={size} viewBox="0 0 200 200" role="img" aria-hidden="true">
      {look.halo && <circle cx="100" cy="70" r="58" fill="#ffe9a8" opacity="0.75" />}
      {look.wings && (
        <g fill="#ffffff" stroke={INK} strokeWidth="3">
          <motion.path
            d="M62 130 C20 110 10 70 30 50 C40 80 55 100 70 112 Z"
            style={{ originX: '70px', originY: '120px' }}
            animate={move ? { rotate: [0, -6, 0] } : undefined}
            transition={{ duration: 1.6, repeat: Infinity }}
          />
          <motion.path
            d="M138 130 C180 110 190 70 170 50 C160 80 145 100 130 112 Z"
            style={{ originX: '130px', originY: '120px' }}
            animate={move ? { rotate: [0, 6, 0] } : undefined}
            transition={{ duration: 1.6, repeat: Infinity }}
          />
        </g>
      )}

      {/* Body: a robe, with a sash if there is one */}
      <path d="M40 200 C44 150 70 128 100 128 C130 128 156 150 160 200 Z" fill={robe} stroke={INK} strokeWidth="3" />
      {look.sash && <path d="M70 140 L135 200 L120 200 L62 148 Z" fill={look.sash} stroke={INK} strokeWidth="2" />}

      <motion.g
        animate={talking && move ? { rotate: [0, -2, 2, 0], y: [0, -1.5, 0] } : { rotate: 0, y: 0 }}
        transition={{ duration: 0.9, repeat: talking ? Infinity : 0 }}
        style={{ originX: '100px', originY: '120px' }}
      >
        {/* Hair behind the head, or a head cloth */}
        {look.headcloth ? (
          <path d="M48 78 C48 30 152 30 152 78 L158 132 L136 124 L64 124 L42 132 Z" fill={look.headcloth} stroke={INK} strokeWidth="3" />
        ) : (
          <path d="M54 78 C50 34 150 34 146 78 L146 100 L54 100 Z" fill={hair} stroke={INK} strokeWidth="3" />
        )}
        {/* Face */}
        <ellipse cx="100" cy="80" rx="38" ry="42" fill={skin} stroke={INK} strokeWidth="3" />
        {/* Fringe */}
        {!look.headcloth && <path d="M62 66 C70 40 130 40 138 66 C120 56 84 56 62 66 Z" fill={hair} />}
        {look.headcloth && <path d="M60 58 C76 40 124 40 140 58 L140 50 C124 32 76 32 60 50 Z" fill={look.headcloth} stroke={INK} strokeWidth="2" />}

        {/* Beard sits under the mouth */}
        {look.beard === 'long' && (
          <path d="M64 88 C62 140 138 140 136 88 C128 108 72 108 64 88 Z" fill={beardColor} stroke={INK} strokeWidth="2.5" />
        )}
        {look.beard === 'short' && (
          <path d="M66 90 C68 124 132 124 134 90 C126 106 74 106 66 90 Z" fill={beardColor} stroke={INK} strokeWidth="2.5" />
        )}

        {/* Eyes blink every few seconds */}
        <motion.g
          style={{ originY: '76px' }}
          animate={move ? { scaleY: [1, 1, 0.1, 1] } : undefined}
          transition={{ duration: 3.2, times: [0, 0.92, 0.96, 1], repeat: Infinity }}
        >
          <ellipse cx="86" cy="76" rx="4.5" ry="5.5" fill={INK} />
          <ellipse cx="114" cy="76" rx="4.5" ry="5.5" fill={INK} />
          <circle cx="87.5" cy="74" r="1.5" fill="#fff" />
          <circle cx="115.5" cy="74" r="1.5" fill="#fff" />
        </motion.g>
        {/* Kind eyebrows and rosy cheeks */}
        <path d="M78 66 Q86 62 94 66 M106 66 Q114 62 122 66" stroke={INK} strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <circle cx="76" cy="92" r="6" fill="#e9877a" opacity="0.45" />
        <circle cx="124" cy="92" r="6" fill="#e9877a" opacity="0.45" />

        {/* The mouth: opens and closes while talking, a smile when quiet */}
        {talking && move ? (
          <motion.ellipse
            cx="100"
            cy="100"
            rx="9"
            fill="#7a2e22"
            stroke={INK}
            strokeWidth="2.5"
            initial={{ ry: 2 }}
            animate={{ ry: [2, 7, 3, 6, 2] }}
            transition={{ duration: 0.6, repeat: Infinity }}
          />
        ) : (
          <path d="M89 98 Q100 108 111 98" stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" />
        )}
      </motion.g>
    </svg>
  );
}

/** God's voice: warm light with rays that grow while He speaks. */
function Light({ talking, size }: { talking: boolean; size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" role="img" aria-hidden="true">
      <defs>
        <radialGradient id="persona-light">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="45%" stopColor="#fff1c4" />
          <stop offset="100%" stopColor="#f4c76a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <motion.g
        style={{ originX: '100px', originY: '100px' }}
        animate={talking ? { rotate: 360 } : undefined}
        transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
      >
        {Array.from({ length: 12 }, (_, i) => (
          <rect key={i} x="97" y="6" width="6" height="40" rx="3" fill="#ffe7b3" transform={`rotate(${i * 30} 100 100)`} />
        ))}
      </motion.g>
      <motion.circle
        cx="100"
        cy="100"
        r="70"
        fill="url(#persona-light)"
        style={{ originX: '100px', originY: '100px' }}
        animate={talking ? { scale: [1, 1.15, 0.95, 1.1, 1] } : { scale: 1 }}
        transition={{ duration: 0.7, repeat: talking ? Infinity : 0 }}
      />
    </svg>
  );
}
