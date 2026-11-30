import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Icon } from '../../icons/Icon';
import { Persona } from './Persona';
import { useSound } from '../../components/Sound';
import { REELS, type Reel } from './reels';
import { loadVoiceOn, saveVoiceOn } from '../voice';

/** Reading pace when there is no voice, in milliseconds per word. */
const WORD_MS = 380;

/** Read a line aloud; calls back with the word index as it speaks. Returns false if speech is missing. */
function speak(text: string, onWord: (i: number) => void, onEnd: () => void, voice = { pitch: 1.05, rate: 0.92 }) {
  try {
    if (!('speechSynthesis' in window)) return false;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = voice.rate;
    u.pitch = voice.pitch;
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

function hush() {
  try {
    window.speechSynthesis?.cancel();
  } catch {
    /* fine */
  }
}

/**
 * One reel: a few story captions, then the Bible line. Each part is read aloud
 * (voice is on by default) with the words lighting up, and progress bars on top
 * fill as it plays. Tap to pause, double-tap to love it. When it ends, the next
 * reel scrolls in by itself.
 */
function ReelCard({
  reel,
  active,
  index,
  voiceOn,
  onDone,
}: {
  reel: Reel;
  active: boolean;
  index: number;
  voiceOn: boolean;
  onDone: () => void;
}) {
  const reduced = useReducedMotion() ?? false;
  const { play } = useSound();
  const parts = [...reel.beats, reel.line];
  const [part, setPart] = useState(0);
  const [lit, setLit] = useState(-1);
  const [paused, setPaused] = useState(false);
  const [loved, setLoved] = useState(false);
  const [burst, setBurst] = useState(0);
  const timer = useRef<number | undefined>(undefined);
  const safety = useRef<number | undefined>(undefined);
  const lastTap = useRef(0);
  const isVerse = part === parts.length - 1;
  const words = parts[part].split(' ');

  const stop = () => {
    window.clearInterval(timer.current);
    window.clearTimeout(timer.current);
    window.clearTimeout(safety.current);
    hush();
  };

  /** Play part `p` from its first word, then move on to the next part. */
  const playPart = useCallback(
    (p: number) => {
      stop();
      setPart(p);
      setLit(-1);
      const text = parts[p];
      const count = text.split(' ').length;
      const next = () => {
        timer.current = window.setTimeout(
          () => {
            if (p + 1 < parts.length) playPart(p + 1);
            else onDone();
          },
          p + 1 < parts.length ? 350 : 1400,
        );
      };
      let finished = false;
      const finish = () => {
        if (finished) return;
        finished = true;
        window.clearTimeout(safety.current);
        setLit(count);
        next();
      };
      const spoke = voiceOn && speak(text, setLit, finish, p === parts.length - 1 ? reel.speaker : undefined);
      // Some phones have speech but never say "done": move on anyway after a while.
      if (spoke) safety.current = window.setTimeout(finish, count * 650 + 2500);
      if (!spoke) {
        let i = -1;
        timer.current = window.setInterval(
          () => {
            i += 1;
            setLit(i);
            if (i >= count) {
              window.clearInterval(timer.current);
              next();
            }
          },
          reduced ? 120 : WORD_MS,
        );
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [voiceOn, reduced, onDone, reel.id],
  );

  useEffect(() => {
    if (active) {
      setPaused(false);
      playPart(0);
    } else stop();
    return stop;
  }, [active, playPart]);

  const onSurfaceTap = () => {
    const now = Date.now();
    if (now - lastTap.current < 300) {
      // Double-tap: love it, with a heart burst.
      setLoved(true);
      setBurst((b) => b + 1);
      play('pop');
      lastTap.current = 0;
      return;
    }
    lastTap.current = now;
    window.setTimeout(() => {
      if (lastTap.current !== now) return; // it became a double-tap
      if (paused) {
        setPaused(false);
        playPart(part);
      } else {
        setPaused(true);
        stop();
      }
    }, 300);
  };

  const fill = (k: number) => (k < part ? 1 : k > part ? 0 : Math.min(1, Math.max(0, (lit + 1) / words.length)));

  return (
    <section
      className="relative flex h-full w-full snap-start snap-always flex-col justify-between overflow-hidden px-5 pb-16 pt-28 text-white"
      aria-label={`Reel ${index + 1} of ${REELS.length}: ${reel.title}`}
      data-testid={`reel-${reel.id}`}
      data-part={part}
      style={{ background: `linear-gradient(160deg, ${reel.colors[0]}, ${reel.colors[1]})` }}
      onClick={(e) => {
        if (!(e.target as HTMLElement).closest('button')) onSurfaceTap();
      }}
    >
      {/* Progress bars, one per part, like short-video stories */}
      <div className="absolute inset-x-4 top-[4.9rem] flex gap-1.5" aria-hidden="true">
        {parts.map((_, k) => (
          <span key={k} className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/30">
            <span className="block h-full rounded-full bg-white transition-[width] duration-300" style={{ width: `${fill(k) * 100}%` }} />
          </span>
        ))}
      </div>

      {/* Moving light and drifting icons, so the clip never sits still */}
      {!reduced && (
        <>
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-20 rounded-full"
            style={{ background: 'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.28), transparent 55%)' }}
            animate={active ? { x: [0, 40, -20, 0], y: [0, -30, 20, 0] } : undefined}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          />
          {active &&
            [0, 1, 2, 3, 4, 5].map((k) => (
              <motion.span
                key={k}
                aria-hidden="true"
                className="pointer-events-none absolute text-white/30"
                style={{ left: `${8 + k * 15}%`, bottom: -40 }}
                animate={{ y: [0, -760], rotate: [0, k % 2 ? 40 : -40], opacity: [0, 1, 0] }}
                transition={{ duration: 7 + k, repeat: Infinity, delay: k * 1.1, ease: 'linear' }}
              >
                <Icon name={reel.floaters[k % reel.floaters.length]} size={26 + (k % 3) * 8} />
              </motion.span>
            ))}
        </>
      )}

      <p className="relative m-0 text-lg font-black uppercase tracking-wider opacity-90">{reel.title}</p>

      {/* The picture: zooms slowly, and glows when the verse comes */}
      <motion.div
        aria-hidden="true"
        className={`relative mx-auto grid place-items-center rounded-full border-4 border-white/70 bg-white/15 ${isVerse ? 'h-60 w-60 overflow-visible' : 'h-44 w-44'}`}
        animate={
          reduced || !active
            ? undefined
            : isVerse
              ? { scale: [1, 1.15, 1.1], boxShadow: '0 0 60px rgba(244,199,106,0.8)' }
              : { scale: [1, 1.06, 1], rotate: [0, 3, -3, 0] }
        }
        transition={{ duration: isVerse ? 1.2 : 4, repeat: isVerse ? 0 : Infinity, ease: 'easeInOut' }}
      >
        <AnimatePresence mode="wait">
          <motion.span
            key={isVerse ? 'speaker' : 'picture'}
            className="grid place-items-center"
            initial={reduced ? undefined : { scale: 0.6 }}
            animate={reduced ? undefined : { scale: 1 }}
            transition={{ duration: 0.3 }}
          >
            {isVerse ? (
              <Persona
                look={reel.speaker.look}
                talking={active && !paused && lit >= 0 && lit < words.length}
                reduced={reduced}
                size={220}
              />
            ) : (
              <Icon name={reel.icon} size={100} strokeWidth={1.6} />
            )}
          </motion.span>
        </AnimatePresence>
        {isVerse && (
          <span
            className="absolute -bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-white px-4 py-1 text-xl font-black text-ink"
            data-testid="reel-persona"
          >
            {reel.speaker.name}
          </span>
        )}
      </motion.div>

      {/* Captions: one part at a time, each word lights up as it is read */}
      <div className="relative min-h-44 pr-16">
        <AnimatePresence mode="wait">
          <motion.div
            key={part}
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -24 }}
            transition={{ duration: 0.3 }}
          >
            {isVerse && (
              <p className="m-0 mb-2 inline-block rounded-full bg-white/90 px-3 py-0.5 text-lg font-black text-ink" data-testid="reel-speaker">
                Bible verse · {reel.speaker.name}, {reel.speaker.who}
              </p>
            )}
            <p
              className={`m-0 font-black leading-snug ${isVerse ? 'font-serif text-3xl italic' : 'text-[1.7rem]'}`}
              data-testid={isVerse ? 'reel-line' : 'reel-beat'}
            >
              {words.map((w, i) => (
                <motion.span
                  key={i}
                  className="mr-2 inline-block"
                  style={{ textShadow: '0 2px 8px rgba(0,0,0,0.45)' }}
                  animate={{
                    opacity: i <= lit || reduced ? 1 : 0.35,
                    y: i === lit && !reduced ? -4 : 0,
                    color: i === lit && !reduced ? '#f4c76a' : '#ffffff',
                  }}
                  transition={{ duration: 0.15 }}
                >
                  {w}
                </motion.span>
              ))}
            </p>
            {isVerse && <p className="m-0 mt-2 text-lg font-bold opacity-90">{reel.ref}</p>}
          </motion.div>
        </AnimatePresence>
      </div>

      {paused && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-black/40 p-5"
        >
          <Icon name="play" size={48} />
        </span>
      )}
      <AnimatePresence>
        {burst > 0 && !reduced && (
          <motion.span
            key={burst}
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/3 -translate-x-1/2 text-[#ff7a8a]"
            initial={{ scale: 0, opacity: 1 }}
            animate={{ scale: 2.4, opacity: 0, y: -40 }}
            transition={{ duration: 0.8 }}
          >
            <Icon name="heart" size={80} fill="#ff7a8a" />
          </motion.span>
        )}
      </AnimatePresence>

      <div className="absolute bottom-24 right-4 flex flex-col items-center gap-4">
        <motion.button
          type="button"
          aria-pressed={loved}
          aria-label="Love this verse"
          className="grid h-14 w-14 place-items-center rounded-full border-2 border-white/80 bg-white/15 text-white"
          whileTap={reduced ? undefined : { scale: 1.3 }}
          onClick={() => {
            setLoved(!loved);
            if (!loved) setBurst((b) => b + 1);
            play('pop');
          }}
        >
          <Icon name="heart" size={28} fill={loved ? '#ff7a8a' : 'none'} />
        </motion.button>
        <button
          type="button"
          aria-label="Play again"
          className="grid h-14 w-14 place-items-center rounded-full border-2 border-white/80 bg-white/15 text-white"
          onClick={() => {
            setPaused(false);
            playPart(0);
          }}
        >
          <Icon name="switch" size={26} />
        </button>
      </div>
    </section>
  );
}

/**
 * Bible Reels: swipe up for the next clip, like short videos, but every clip is
 * a tiny Bible story that ends on a verse, read aloud. Each one plays the next by
 * itself. No feed of strangers, no comments, no endless scroll: one short set,
 * then a friendly end.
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
  const goTo = useCallback((i: number) => {
    const el = box.current;
    if (el) el.scrollTo({ top: i * el.clientHeight, behavior: 'smooth' });
  }, []);
  const [doneCallbacks] = useState(() => REELS.map((_, i) => () => goTo(i + 1)));

  useEffect(() => hush, []);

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
            <ReelCard reel={r} index={i} active={i === active} voiceOn={voiceOn} onDone={doneCallbacks[i]} />
          </div>
        ))}
        <section className="flex h-full snap-start flex-col items-center justify-center gap-4 bg-cream p-6 text-center text-ink">
          <p className="m-0 text-3xl font-black">That’s all for today!</p>
          <p className="m-0 text-lg font-semibold">Pick your favorite verse and tell someone at home.</p>
          <button type="button" className="btn" onClick={() => goTo(0)}>
            Watch again
          </button>
          <button type="button" className="btn-secondary" onClick={onBack}>
            Back to my Bible
          </button>
        </section>
      </div>
      <div className="pointer-events-none fixed inset-x-0 top-0 z-40 mx-auto flex max-w-md items-center justify-between p-3">
        <button type="button" className="btn-secondary pointer-events-auto px-4" onClick={onBack} aria-label="Back">
          <Icon name="back" size={24} />
        </button>
        <span className="rounded-full bg-black/40 px-3 py-1 text-lg font-black text-white" aria-hidden="true">
          {Math.min(active + 1, REELS.length)} / {REELS.length}
        </span>
        <button type="button" className="btn-secondary pointer-events-auto px-4 text-lg" aria-pressed={voiceOn} onClick={toggleVoice}>
          {voiceOn ? 'Voice on' : 'Voice off'}
        </button>
      </div>
      <p className="pointer-events-none fixed inset-x-0 bottom-4 z-40 m-0 text-center font-bold text-white/90">
        Tap to pause · Double-tap to love · Swipe up
      </p>
    </div>
  );
}
