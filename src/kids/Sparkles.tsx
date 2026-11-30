import { motion, useReducedMotion } from 'framer-motion';
import { useMemo } from 'react';

/**
 * Gentle twinkling sparkles in the background. Decorative only: hidden from
 * screen readers, never block taps, and off with reduced motion.
 */
export function Sparkles({ count = 14, className = 'fixed inset-0' }: { count?: number; className?: string }) {
  const reduced = useReducedMotion() ?? false;
  const dots = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        left: (i * 37 + 11) % 100,
        top: (i * 53 + 7) % 100,
        delay: (i % 7) * 0.45,
        dur: 2.2 + (i % 4) * 0.6,
        size: i % 3 === 0 ? 'text-2xl' : i % 3 === 1 ? 'text-lg' : 'text-base',
        glyph: i % 4 === 0 ? '✨' : i % 4 === 1 ? '✦' : i % 4 === 2 ? '⋆' : '✧',
      })),
    [count],
  );
  if (reduced) return null;
  return (
    <div aria-hidden="true" className={`pointer-events-none -z-0 overflow-hidden ${className}`}>
      {dots.map((d, i) => (
        <motion.span
          key={i}
          className={`absolute text-gold ${d.size}`}
          style={{ left: `${d.left}%`, top: `${d.top}%` }}
          animate={{ opacity: [0, 1, 0], scale: [0.4, 1.1, 0.4], rotate: [0, 90, 180] }}
          transition={{ duration: d.dur, delay: d.delay, repeat: Infinity, ease: 'easeInOut' }}
        >
          {d.glyph}
        </motion.span>
      ))}
    </div>
  );
}
