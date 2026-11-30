import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Icon } from '../../icons/Icon';
import { useSound } from '../../components/Sound';
import { REELS, type Reel } from './reels';
import { loadVoiceOn, saveVoiceOn } from '../voice';

/** Read a line aloud; calls back with the word index as it speaks. Silent if speech is missing. */
function speak(text: string, onWord: (i: number) => void, onEnd: () => void) {
  try {
    if (!('speechSynthesis' in window)) return false;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 0.9;
    u.pitch = 1.05;
    const starts: number[] = [];
    text.split(' ').reduce((at, w) => (starts.push(at), at + w.length + 1), 0);
    u.onboundary = (e) => {
      const i = starts.findIndex((s, k) => e.charIndex >= s && (k === starts.length - 1 || e.charIndex < starts[k + 1]));
      if (i >= 0) onWord(i);
    };
    u.onend = onEnd;
    window.speechSynthesis.speak(u);
    return true;
  } catch {
    return false;
  }
}

function ReelCard({ reel, active, index, voiceOn }: { reel: Reel; active: boolean; index: number; voiceOn: boolean }) {
  const reduced = useReducedMotion() ?? false;
  const { play } = useSound();
  const words = reel.line.split(' ');
  const [lit, setLit] = useState(-1);
  const [loved, setLoved] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  const start = () => {
    window.clearInterval(timer.current);
    setLit(-1);
    const spoke = voiceOn && speak(reel.line, setLit, () => setLit(words.length));
    if (!spoke) {
      // No voice: light the words up at reading pace.
      let i = -1;
      timer.current = window.setInterval(() => {
        i += 1;
        setLit(i);
        if (i >= words.length) window.clearInterval(timer.current);
      }, reduced ? 1 : 380);
    }
  };

  useEffect(() => {
    if (active) start();
    else {
      window.clearInterval(timer.current);
      try {
        window.speechSynthesis?.cancel();
      } catch {
        /* fine */
      }
    }
    return () => window.clearInterval(timer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, voiceOn]);

  return (
    <section
      className="relative flex h-full w-full snap-start snap-always flex-col justify-between overflow-hidden p-5 text-white"
      aria-label={`Reel ${index + 1} of ${REELS.length}: ${reel.title}`}
      data-testid={`reel-${reel.id}`}
      style={{ background: `linear-gradient(160deg, ${reel.colors[0]}, ${reel.colors[1]})` }}
    >
      {/* Moving light and the big picture */}
      {!reduced && (
        <motion.div
          aria-hidden="true"
          className="absolute -inset-20 rounded-full"
          style={{ background: 'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.28), transparent 55%)' }}
          animate={active ? { x: [0, 40, -20, 0], y: [0, -30, 20, 0] } : undefined}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}
      <p className="relative m-0 text-lg font-black uppercase tracking-wider opacity-90">{reel.title}</p>
      <motion.div
        aria-hidden="true"
        className="relative mx-auto grid h-40 w-40 place-items-center rounded-full border-4 border-white/70 bg-white/15"
        animate={active && !reduced ? { scale: [1, 1.08, 1], rotate: [0, 3, -3, 0] } : undefined}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      >
        <Icon name={reel.icon} size={96} strokeWidth={1.6} />
      </motion.div>
      <div className="relative">
        <p className="m-0 text-3xl font-black leading-snug" data-testid="reel-line">
          {words.map((w, i) => (
            <motion.span
              key={i}
              className="mr-2 inline-block"
              animate={{ opacity: i <= lit || reduced ? 1 : 0.35, y: i === lit && !reduced ? -4 : 0 }}
              transition={{ duration: 0.2 }}
            >
              {w}
            </motion.span>
          ))}
        </p>
        <p className="m-0 mt-2 text-lg font-bold opacity-90">{reel.ref}</p>
      </div>
      <div className="absolute bottom-24 right-4 flex flex-col items-center gap-4">
        <motion.button
          type="button"
          aria-pressed={loved}
          aria-label="Love this verse"
          className="grid h-14 w-14 place-items-center rounded-full border-2 border-white/80 bg-white/15 text-white"
          whileTap={reduced ? undefined : { scale: 1.3 }}
          onClick={() => {
            setLoved(!loved);
            play('pop');
          }}
        >
          <Icon name="heart" size={28} fill={loved ? '#ff7a8a' : 'none'} />
        </motion.button>
        <button
          type="button"
          aria-label="Play again"
          className="grid h-14 w-14 place-items-center rounded-full border-2 border-white/80 bg-white/15 text-white"
          onClick={start}
        >
          <Icon name="play" size={26} />
        </button>
      </div>
    </section>
  );
}

/**
 * Bible Reels: swipe up for the next clip, like short videos, but every clip is
 * a Bible verse read aloud (when sound is on) with words lighting up as they are read.
 * No feed of strangers, no comments, no endless scroll: one short set, then a friendly end.
 */
export function Reels({ onBack }: { onBack: () => void }) {
  const [active, setActive] = useState(0);
  const box = useRef<HTMLDivElement | null>(null);
  const [voiceOn, setVoiceOn] = useState(loadVoiceOn);
  const toggleVoice = () =>
    setVoiceOn((v) => {
      saveVoiceOn(!v);
      return !v;
    });

  const onScroll = () => {
    const el = box.current;
    if (!el) return;
    setActive(Math.round(el.scrollTop / el.clientHeight));
  };

  return (
    <div className="fixed inset-0 z-30 bg-ink">
      <div
        ref={box}
        onScroll={onScroll}
        className="mx-auto h-full w-full max-w-md snap-y snap-mandatory overflow-y-scroll"
        data-testid="reels"
      >
        {REELS.map((r, i) => (
          <div key={r.id} className="h-full w-full">
            <ReelCard reel={r} index={i} active={i === active} voiceOn={voiceOn} />
          </div>
        ))}
        <section className="flex h-full snap-start flex-col items-center justify-center gap-4 bg-cream p-6 text-center text-ink">
          <p className="m-0 text-3xl font-black">That’s all for today!</p>
          <p className="m-0 text-lg font-semibold">Pick your favorite verse and tell someone at home.</p>
          <button type="button" className="btn" onClick={onBack}>
            Back to my Bible
          </button>
        </section>
      </div>
      <div className="pointer-events-none fixed inset-x-0 top-0 z-40 mx-auto flex max-w-md items-center justify-between p-3">
        <button type="button" className="btn-secondary pointer-events-auto px-4" onClick={onBack} aria-label="Back">
          <Icon name="back" size={24} />
        </button>
        <button type="button" className="btn-secondary pointer-events-auto px-4 text-base" aria-pressed={voiceOn} onClick={toggleVoice}>
          {voiceOn ? 'Voice on' : 'Voice off'}
        </button>
      </div>
      <p className="pointer-events-none fixed inset-x-0 bottom-4 z-40 m-0 text-center font-bold text-white/90">Swipe up for the next one</p>
    </div>
  );
}
