import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { loadVoiceOn } from '../kids/voice';

const SEEN = 'omnes.intro';

/** True when the opening has already played in this browser session. */
export function introSeen(): boolean {
  try {
    return sessionStorage.getItem(SEEN) === '1';
  } catch {
    return true;
  }
}

/**
 * The opening, from Genesis 1:3. A black screen; when tapped, a voice says
 * "Let there be light", light bursts out, and the home screen appears. Plays
 * once per visit. The words are on screen too, so it works with no sound.
 */
export function Intro({ onDone }: { onDone: () => void }) {
  const reduced = useReducedMotion() ?? false;
  const [phase, setPhase] = useState<'dark' | 'word' | 'light'>('dark');

  const begin = () => {
    if (phase !== 'dark') return;
    try {
      sessionStorage.setItem(SEEN, '1');
    } catch {
      /* fine */
    }
    setPhase('word');
    try {
      if (loadVoiceOn() && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        // Deep, slow, and full: God speaking at creation. "LIGHT!" lands on its own.
        const deep = window.speechSynthesis
          .getVoices()
          .find((v) => /en/i.test(v.lang) && /male|daniel|david|george|fred|alex/i.test(v.name));
        const say = (text: string, rate: number, pitch: number) => {
          const u = new SpeechSynthesisUtterance(text);
          u.rate = rate;
          u.pitch = pitch;
          u.volume = 1;
          if (deep) u.voice = deep;
          window.speechSynthesis.speak(u);
        };
        say('Let there be', 0.62, 0.3);
        say('LIGHT!', 0.5, 0.55);
      }
    } catch {
      /* the words are on screen */
    }
    window.setTimeout(() => setPhase('light'), reduced ? 300 : 2200);
    window.setTimeout(onDone, reduced ? 600 : 3400);
  };

  return (
    <button
      type="button"
      data-testid="intro"
      onClick={begin}
      aria-label={phase === 'dark' ? 'Tap to begin' : 'Let there be light'}
      className="fixed inset-0 z-50 grid cursor-pointer place-items-center overflow-hidden border-0 bg-black p-6 text-center text-white"
    >
      {phase === 'dark' && (
          <motion.span
            key="tap"
            className="text-2xl font-black"
            animate={reduced ? undefined : { opacity: [0.4, 1, 0.4] }}
            transition={{ repeat: Infinity, duration: 2.4 }}
          >
            Tap to begin
          </motion.span>
        )}
        {phase !== 'dark' && (
          <motion.span
            key="word"
            className="font-serif text-4xl italic"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
          >
            “Let there be <strong className="block text-6xl not-italic tracking-wide">LIGHT!</strong>”
            <span className="mt-2 block text-lg not-italic opacity-80">Genesis 1:3</span>
          </motion.span>
        )}
      {phase === 'light' && (
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 block h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{ background: 'radial-gradient(circle, #fffaf2 0%, #f4c76a 45%, #f3eadb 70%)' }}
          initial={{ scale: 0 }}
          animate={{ scale: 30 }}
          transition={{ duration: reduced ? 0.2 : 1.1, ease: 'easeIn' }}
        />
      )}
    </button>
  );
}
