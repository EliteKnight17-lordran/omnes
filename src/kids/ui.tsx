import { motion, useReducedMotion } from 'framer-motion';
import type { ReactNode } from 'react';
import { useFocusHeading } from '../components/useFocusHeading';
import { Icon } from '../icons/Icon';
import { SoundToggle } from '../components/Sound';

/** Top of every kids' page: a back button, the page title, and the lamb guide. */
export function KidsHeader({
  title,
  onBack,
  backLabel = 'Back',
  focusKey,
}: {
  title: string;
  onBack?: () => void;
  backLabel?: string;
  focusKey: string;
}) {
  const ref = useFocusHeading<HTMLHeadingElement>(focusKey);
  return (
    <header className="flex items-center gap-3">
      {onBack && (
        <button type="button" className="btn-secondary px-4" onClick={onBack} aria-label={backLabel}>
          <Icon name="back" size={24} />
        </button>
      )}
      <h1 ref={ref} tabIndex={-1} className="m-0 flex-1 text-2xl font-black leading-tight md:text-4xl">
        {title === 'Omnes' && <Icon name="cross" size={26} className="mr-1 inline align-[-4px]" />}
        {title}
      </h1>
      <SoundToggle />
    </header>
  );
}

/** The little lamb guide, gently bobbing. */
export function Lamb({ size = 40 }: { size?: number }) {
  const reduced = useReducedMotion() ?? false;
  return (
    <motion.span
      aria-hidden="true"
      className="inline-grid select-none place-items-center rounded-full border-[2.5px] border-ink bg-white p-1 text-ink"
      animate={reduced ? undefined : { y: [0, -6, 0], rotate: [0, -4, 0] }}
      transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
    >
      <Icon name="lamb" size={size - 12} />
    </motion.span>
  );
}

/** A speech bubble from the lamb. */
export function Bubble({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-end gap-2">
      <Lamb size={52} />
      <div className="card relative flex-1 rounded-bl-md px-4 py-3 text-lg font-bold">{children}</div>
    </div>
  );
}

const BURST = ['✦', '✧', '♥', '✦', '★', '✧'];
const BURST_COLORS = ['#e0a83a', '#8a4520', '#7d9a6a', '#c78a2c', '#e0a83a', '#d77a6a'];

/** A short, joyful burst of emoji. Hidden from screen readers; skipped with reduced motion. */
export function Confetti({ show }: { show: boolean }) {
  const reduced = useReducedMotion() ?? false;
  if (!show || reduced) return null;
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {Array.from({ length: 18 }, (_, i) => {
        const angle = (i / 18) * Math.PI * 2;
        const dist = 140 + (i % 3) * 50;
        return (
          <motion.span
            key={i}
            className="absolute left-1/2 top-1/2 text-3xl font-black"
            style={{ color: BURST_COLORS[i % BURST_COLORS.length] }}
            initial={{ x: 0, y: 0, scale: 0.4, opacity: 1 }}
            animate={{ x: Math.cos(angle) * dist, y: Math.sin(angle) * dist, scale: 1.3, opacity: 0, rotate: 200 }}
            transition={{ duration: 1.1, ease: 'easeOut' }}
          >
            {BURST[i % BURST.length]}
          </motion.span>
        );
      })}
    </div>
  );
}

/** Lays children in with a little stagger. */
export const stagger = {
  container: { hidden: {}, show: { transition: { staggerChildren: 0.07 } } },
  item: {
    hidden: { opacity: 0, y: 18, scale: 0.96 },
    show: { opacity: 1, y: 0, scale: 1, transition: { type: 'spring', stiffness: 320, damping: 24 } },
  },
} as const;
