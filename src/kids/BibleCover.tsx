import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useFocusHeading } from '../components/useFocusHeading';
import { useSound } from '../components/Sound';
import { Icon } from '../icons/Icon';

/**
 * The kids' front door: a closed Bible. "Tap the Bible" makes it glow and open,
 * then the open-book home appears. One real button, so tap, click, Enter and
 * Space all work. Reduced motion opens it at once.
 */
export function BibleCover({ onOpen }: { onOpen: () => void }) {
  const reduced = useReducedMotion() ?? false;
  const { play } = useSound();
  const headingRef = useFocusHeading<HTMLHeadingElement>('bible-cover');
  const [opening, setOpening] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const open = () => {
    if (opening) return;
    setOpening(true);
    play('success');
    timer.current = window.setTimeout(onOpen, reduced ? 0 : 2600);
  };

  return (
    <div className="flex min-h-[80vh] flex-col items-center justify-center gap-6 text-center">
      <h1 ref={headingRef} tabIndex={-1} className="m-0 text-3xl font-black md:text-5xl">
        {opening ? 'Let’s open God’s Word!' : 'Tap the Bible'}
      </h1>

      <button
        type="button"
        onClick={open}
        aria-label="Tap the Bible to open it"
        data-testid="tap-bible"
        className="relative border-0 bg-transparent p-0"
        style={{ perspective: 1000, borderRadius: 16 }}
      >
        {/* Glow behind the book */}
        <motion.span
          aria-hidden="true"
          className="absolute -inset-10 rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(255,214,120,0.95) 0%, rgba(255,214,120,0) 65%)' }}
          initial={{ opacity: 0.35, scale: 0.9 }}
          animate={
            opening
              ? { opacity: 1, scale: 1.6 }
              : reduced
                ? { opacity: 0.4 }
                : { opacity: [0.3, 0.6, 0.3], scale: [0.92, 1.02, 0.92] }
          }
          transition={opening ? { duration: 0.8 } : { duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
        />

        <motion.span
          aria-hidden="true"
          className="relative block h-64 w-60 md:h-80 md:w-80"
          style={{ transformStyle: 'preserve-3d' }}
          animate={
            reduced
              ? undefined
              : opening
                ? { x: '46%', scale: 0.8, y: 0, rotate: 0 }
                : { y: [0, -8, 0], rotate: [-2, 2, -2] }
          }
          transition={opening ? { duration: 0.9, ease: 'easeInOut' } : { duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        >
          {/* Pages under the cover */}
          <span
            className="absolute inset-0 grid place-items-center rounded-r-2xl rounded-l-md border-[3px] border-ink bg-parchment p-4 font-serif text-lg italic"
            style={{ boxShadow: 'inset 10px 0 18px rgba(42,33,25,0.12)' }}
          >
            “Your word is a lamp to my feet.”
            <br />
            <span className="not-italic font-sans text-base font-bold">Psalm 119:105</span>
          </span>
          {/* Pages flipping fast after the cover opens */}
          {opening &&
            !reduced &&
            Array.from({ length: 9 }, (_, i) => (
              <motion.span
                key={i}
                className="absolute inset-y-1 left-0 right-1 rounded-r-xl border-2 border-[#cdbb9a]"
                style={{
                  transformOrigin: 'left center',
                  background:
                    'repeating-linear-gradient(180deg, #fffaf2 0 14px, #efe3cf 14px 15px)',
                  boxShadow: 'inset -8px 0 14px rgba(42,33,25,0.10)',
                }}
                initial={{ rotateY: 0 }}
                animate={{ rotateY: -172 }}
                transition={{ duration: 0.55, delay: 0.9 + i * 0.12, ease: [0.4, 0, 0.2, 1] }}
              />
            ))}
          {/* Cover, hinged on the left. It has two faces, so it stays visible once it swings open. */}
          <motion.span
            className="absolute inset-0"
            style={{ transformOrigin: 'left center', transformStyle: 'preserve-3d' }}
            animate={opening ? { rotateY: -178 } : { rotateY: 0 }}
            transition={{ duration: reduced ? 0 : 1.2, delay: reduced ? 0 : 0.35, ease: [0.6, 0.05, 0.3, 1] }}
          >
            {/* Front of the cover */}
            <span
              className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-r-2xl rounded-l-md border-[3px] border-ink text-parchment"
              style={{
                background: 'linear-gradient(135deg, #8a4520 0%, #6b3416 100%)',
                boxShadow: '6px 6px 0 #2a2119',
              }}
            >
              <motion.span
                className="flex flex-col items-center gap-3"
                animate={{ opacity: opening ? 0 : 1 }}
                transition={{ delay: opening && !reduced ? 0.75 : 0, duration: 0.1 }}
              >
              <span className="text-gold">
                <Icon name="cross" size={64} strokeWidth={2.5} />
              </span>
              <span className="text-2xl font-black tracking-wide text-[#ffe7b3]">HOLY BIBLE</span>
              </motion.span>
              <span className="absolute left-3 top-0 h-full w-1.5 rounded bg-[#5a2b12]" />
            </span>
          </motion.span>
        </motion.span>
      </button>

      <motion.p
        className="m-0 text-lg font-bold"
        animate={reduced || opening ? undefined : { opacity: [0.55, 1, 0.55] }}
        transition={{ duration: 1.8, repeat: Infinity }}
      >
        {opening ? '' : 'Tap it to begin'}
      </motion.p>
    </div>
  );
}
