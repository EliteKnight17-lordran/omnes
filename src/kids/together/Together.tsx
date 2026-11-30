import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useSound } from '../../components/Sound';
import { useAnnounce } from '../../components/LiveRegion';
import { Confetti, KidsHeader } from '../ui';
import { QUESTIONS } from './questions';
import { Icon, IconBadge } from '../../icons/Icon';
import { feedPet } from '../pet/pet';
import { answer, currentQuestion, startMatch, type MatchState, type Mode } from './match';

const PLAYERS = ['Team 1', 'Team 2'];

/**
 * Sunday school play: the class plays together in Sunday school, on the
 * teacher's phone or screen. The teacher starts it; at home kids use Games.
 * Team Ark (co-op) or Friendly match (two class teams take turns).
 */
export function Together({ onBack, solo = false }: { onBack: () => void; solo?: boolean }) {
  const reduced = useReducedMotion() ?? false;
  const { play } = useSound();
  const announce = useAnnounce();
  const [state, setState] = useState<MatchState | null>(() => (solo ? startMatch('coop', QUESTIONS.length) : null));
  const [teacherHere, setTeacherHere] = useState(solo);

  if (!teacherHere) {
    return (
      <div className="flex flex-col gap-5">
        <KidsHeader title="Sunday school play" onBack={onBack} focusKey="together-gate" />
        <div className="card flex flex-col items-center gap-3 p-6 text-center">
          <IconBadge name="church" size={40} />
          <p className="m-0 text-2xl font-black">This game is for Sunday school</p>
          <p className="m-0 text-lg font-semibold">Play it with your class and your teacher. At home, try Games or Bible Reels!</p>
          <button type="button" data-testid="teacher-start" className="btn mt-2" onClick={() => setTeacherHere(true)}>
            Teacher: start the class game
          </button>
          <button type="button" className="btn-secondary" onClick={onBack}>
            Back home
          </button>
        </div>
      </div>
    );
  }

  if (!state) {
    return (
      <div className="flex flex-col gap-5">
        <KidsHeader title="Sunday school play" onBack={onBack} focusKey="together" />
        <p className="m-0 text-lg font-semibold">Your class plays on one screen. No chat, no strangers: just your class and your teacher.</p>
        {(
          [
            ['coop', 'ark', 'Team Ark', 'Work together! Every right answer brings an animal into the ark.'],
            ['match', 'together', 'Friendly match', 'Take turns answering. Cheer for each other!'],
          ] as const
        ).map(([mode, icon, title, text]) => (
          <motion.button
            key={mode}
            type="button"
            data-testid={`mode-${mode}`}
            className="card flex items-center gap-4 p-5 text-left"
            whileTap={reduced ? undefined : { scale: 0.96 }}
            onClick={() => setState(startMatch(mode as Mode, QUESTIONS.length))}
          >
            <IconBadge name={icon} size={34} />
            <span>
              <span className="block text-2xl font-black">{title}</span>
              <span className="block font-semibold">{text}</span>
            </span>
          </motion.button>
        ))}
      </div>
    );
  }

  const q = currentQuestion(state, QUESTIONS);
  const pick = (i: number) => {
    const next = answer(state, QUESTIONS, i);
    play(next.last?.right ? 'success' : 'tap');
    const msg = next.last?.right
      ? 'Yes! That’s right!'
      : state.mode === 'coop'
        ? 'Good try! Think again together.'
        : `Good try! The answer is ${q.choices[q.answer].text}.`;
    announce(msg);
    if (next.finished && !state.finished) feedPet();
    setState(next);
  };

  const title = solo ? 'Bible Quiz' : state.mode === 'coop' ? 'Team Ark' : 'Friendly match';
  return (
    <div className="flex flex-col gap-4">
      <KidsHeader title={title} onBack={solo ? onBack : () => setState(null)} focusKey={`together-${state.mode}`} />
      <Confetti show={state.finished} />

      {state.mode === 'coop' ? (
        <div className="card flex flex-col gap-2 p-4" aria-label={`${state.team} of ${state.goal} animals in the ark`}>
          <p className="m-0 font-bold">
            Ark: {state.team} of {state.goal}
          </p>
          <div className="flex min-h-12 flex-wrap items-center gap-1 text-brand-700" aria-hidden="true">
            <Icon name="ark" size={40} />
            <AnimatePresence>
              {Array.from({ length: state.team }, (_, a) => (
                <motion.span key={a} className="text-ink" initial={reduced ? undefined : { scale: 0, y: -30 }} animate={{ scale: 1, y: 0 }}>
                  <Icon name="lamb" size={30} />
                </motion.span>
              ))}
            </AnimatePresence>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {PLAYERS.map((p, i) => (
            <div
              key={p}
              className={`card p-3 text-center ${state.player === i && !state.finished ? 'ring-4 ring-gold' : ''}`}
              data-testid={`score-${i + 1}`}
            >
              <p className="m-0 font-black">{p}</p>
              <p className="m-0 text-2xl font-black text-gold">{'★'.repeat(state.scores[i]) || '–'}</p>
            </div>
          ))}
        </div>
      )}

      {state.finished ? (
        <section className="card flex flex-col items-center gap-3 p-6 text-center" role="status">
          <span className="text-brand-700">
            <Icon name={state.mode === 'coop' ? 'ark' : 'heart'} size={64} />
          </span>
          <p className="m-0 text-2xl font-black">
            {solo ? 'The ark is full! Well done!' : state.mode === 'coop' ? 'The ark is full! Great teamwork!' : 'Great game! Give each other a high five!'}
          </p>
          <p className="m-0 font-semibold">“How good and pleasant it is when God’s people live together in unity!” Psalm 133:1</p>
          <button type="button" className="btn" onClick={() => setState(startMatch(state.mode, QUESTIONS.length))}>
            Play again
          </button>
        </section>
      ) : (
        <AnimatePresence mode="wait">
          <motion.section
            key={state.at}
            className="card flex flex-col gap-3 p-5"
            initial={reduced ? undefined : { x: 40, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={reduced ? undefined : { x: -40, opacity: 0 }}
          >
            {!solo && (
              <p className="m-0 font-bold text-brand-700" data-testid="turn">
                {PLAYERS[state.player]}’s turn
              </p>
            )}
            <h2 className="m-0 text-2xl font-black">{q.q}</h2>
            <div className="grid gap-2">
              {q.choices.map((c, i) => (
                <motion.button
                  key={c.text}
                  type="button"
                  className="btn-secondary justify-start text-lg"
                  whileTap={reduced ? undefined : { scale: 0.96 }}
                  onClick={() => pick(i)}
                >
                  {c.text}
                </motion.button>
              ))}
            </div>
            {state.last && (
              <p className="m-0 font-bold" data-testid="together-feedback">
                {state.last.right ? 'Yes! That’s right!' : 'Good try!'} <span className="font-semibold">({q.ref})</span>
              </p>
            )}
          </motion.section>
        </AnimatePresence>
      )}
    </div>
  );
}
