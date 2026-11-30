import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export interface MotionWrapperProps {
  children: ReactNode;
  className?: string;
  /** Changing the key re-triggers the enter animation (e.g. a scene id). */
  motionKey?: string | number;
}

/** Transition variants for a screen/scene change. Pure so it can be tested. */
export function getTransitionProps(reduced: boolean) {
  if (reduced) {
    // Reduced motion: fade only, near-instant, no movement (Requirement 12.5).
    return {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      transition: { duration: 0.01 },
    };
  }
  return {
    initial: { opacity: 0, y: 24 },
    animate: { opacity: 1, y: 0 },
    transition: { type: 'spring' as const, stiffness: 260, damping: 26 },
  };
}

/** Animates a screen or Scene change with Framer Motion (Requirements 12.5, 15.4). */
export function MotionWrapper({ children, className, motionKey }: MotionWrapperProps) {
  const reduced = useReducedMotion() ?? false;
  const props = getTransitionProps(reduced);
  return (
    <motion.div
      key={motionKey}
      className={className}
      initial={props.initial}
      animate={props.animate}
      transition={props.transition}
    >
      {children}
    </motion.div>
  );
}
