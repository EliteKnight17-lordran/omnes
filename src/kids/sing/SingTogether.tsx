import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Icon, IconBadge, type IconName } from '../../icons/Icon';
import { Confetti, KidsHeader } from '../ui';
import { SONGS, type Song } from './songs';

const ACTIONS: Record<NonNullable<Song['lines'][number]['action']>, { icon: IconName; label: string }> = {
  clap: { icon: 'together', label: 'Clap!' },
  'hands-up': { icon: 'sun', label: 'Hands up!' },
  heart: { icon: 'heart', label: 'Hand on heart' },
  march: { icon: 'steps', label: 'March!' },
};

/**
 * Sing together: a parent, teacher, or worship leader picks a song and leads;
 * children follow the big words. A dot bounces on each word at the song's beat,
 * and a simple move (clap, hands up) shows for each line. The grown-up controls
 * the pace: pause, slower, faster, next line.
 */
export function SingTogether({ onBack }: { onBack: () => void }) {
  const reduced = useReducedMotion() ?? false;
  const [song, setSong] = useState<Song | null>(null);
  const [line, setLine] = useState(0);
  const [word, setWord] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const done = song !== null && line >= song.lines.length;

  useEffect(() => {
    if (!song || !playing || done) return;
    const words = song.lines[line].text.split(' ').length;
    const ms = 60000 / (song.bpm * speed);
    const id = window.setInterval(() => {
      setWord((w) => {
        if (w + 1 < words) return w + 1;
        // End of the line: a short breath, then the next line.
        window.setTimeout(() => {
          setLine((l) => l + 1);
          setWord(0);
        }, ms);
        return words; // past the last word while we wait
      });
    }, ms);
    return () => window.clearInterval(id);
  }, [song, line, playing, speed, done]);

  if (!song) {
    return (
      <div className="flex flex-col gap-4">
        <KidsHeader title="Sing together" onBack={onBack} focusKey="sing" />
        <p className="m-0 text-lg font-semibold">
          For a grown-up to lead: a parent, a teacher, or the worship team. Pick a song, press start, and sing. Kids
          follow the big words and do the moves!
        </p>
        {SONGS.map((s) => (
          <motion.button
            key={s.id}
            type="button"
            data-testid={`song-${s.id}`}
            className="card flex items-center gap-4 p-5 text-left"
            whileTap={reduced ? undefined : { scale: 0.96 }}
            onClick={() => {
              setSong(s);
              setLine(0);
              setWord(0);
              setPlaying(true);
            }}
          >
            <IconBadge name="heart" size={30} />
            <span>
              <span className="block text-2xl font-black">{s.title}</span>
              <span className="block font-semibold">
                {s.lines.length} lines · Start: {s.lines[0].text}
              </span>
            </span>
          </motion.button>
        ))}
        <p className="m-0 text-[1rem] font-semibold text-[#5a4a3a]">
          Worship teams can add their own songs, if the church has the right to show the words.
        </p>
      </div>
    );
  }

  const current = song.lines[Math.min(line, song.lines.length - 1)];
  const next = song.lines[line + 1];
  const words = current.text.split(' ');
  const action = current.action ? ACTIONS[current.action] : null;

  return (
    <div className="flex flex-col gap-4">
      <KidsHeader title={song.title} onBack={() => setSong(null)} focusKey={`sing-${song.id}`} />
      <Confetti show={done} />

      <div
        className="play-area relative flex min-h-80 flex-col items-center justify-center gap-5 overflow-hidden rounded-3xl border-[2.5px] border-ink p-5 text-center text-white"
        style={{ background: 'linear-gradient(160deg, #2a2119, #8a4520)' }}
        data-testid="sing-stage"
        data-line={line}
      >
        {done ? (
          <>
            <p className="m-0 text-4xl font-black">Amen! Great singing!</p>
            <button
              type="button"
              className="btn"
              onClick={() => {
                setLine(0);
                setWord(0);
                setPlaying(true);
              }}
            >
              Sing it again
            </button>
          </>
        ) : (
          <>
            <AnimatePresence mode="wait">
              {action && (
                <motion.span
                  key={`a-${line}`}
                  className="flex items-center gap-2 rounded-full bg-brand-300 px-4 py-1 text-xl font-black text-ink"
                  initial={reduced ? undefined : { scale: 0 }}
                  animate={reduced ? undefined : { scale: [1, 1.12, 1] }}
                  transition={{ repeat: Infinity, duration: 60 / (song.bpm * speed) }}
                >
                  <Icon name={action.icon} size={24} /> {action.label}
                </motion.span>
              )}
            </AnimatePresence>
            <AnimatePresence mode="wait">
              <motion.p
                key={line}
                className="m-0 text-[2rem] font-black leading-snug"
                data-testid="sing-line"
                initial={reduced ? { opacity: 0 } : { opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, y: -30 }}
              >
                {words.map((w, i) => (
                  <span key={i} className="relative mr-2 inline-block">
                    {i === word && !reduced && (
                      <motion.span
                        aria-hidden="true"
                        className="absolute -top-4 left-1/2 block h-3 w-3 -translate-x-1/2 rounded-full bg-brand-300"
                        animate={{ y: [0, -10, 0] }}
                        transition={{ duration: 60 / (song.bpm * speed), repeat: Infinity }}
                      />
                    )}
                    <span style={{ color: i <= word ? '#f4c76a' : '#ffffff' }}>{w}</span>
                  </span>
                ))}
              </motion.p>
            </AnimatePresence>
            {next && <p className="m-0 text-lg font-bold text-white/70">Next: {next.text}</p>}
          </>
        )}
      </div>

      <p className="m-0 text-center text-lg font-bold">
        Line {Math.min(line + 1, song.lines.length)} of {song.lines.length}
      </p>
      <div className="grid grid-cols-2 gap-3">
        <button type="button" className="btn" disabled={done} onClick={() => setPlaying(!playing)}>
          {playing ? 'Pause' : 'Play'}
        </button>
        <button
          type="button"
          className="btn-secondary"
          disabled={done}
          onClick={() => {
            setLine((l) => l + 1);
            setWord(0);
          }}
        >
          Next line
        </button>
        <button type="button" className="btn-secondary" onClick={() => setSpeed((s) => Math.max(0.6, +(s - 0.2).toFixed(1)))}>
          Slower
        </button>
        <button type="button" className="btn-secondary" onClick={() => setSpeed((s) => Math.min(1.6, +(s + 0.2).toFixed(1)))}>
          Faster
        </button>
      </div>
    </div>
  );
}
