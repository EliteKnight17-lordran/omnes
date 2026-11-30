import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useSound } from '../../components/Sound';
import { useAnnounce } from '../../components/LiveRegion';
import { Confetti, KidsHeader } from '../ui';
import { QUESTIONS } from './questions';
import { answer, currentQuestion, startMatch, type MatchState, type Mode } from './match';

const PLAYERS = ['🐑 Lamb 1', '🐏 Lamb 2'];

/** Play together on one phone: Team Ark (co-op) or Friendly match (take turns). */
export function Together({ onBack }: { onBack: () => void }) {
  const reduced = useReducedMotion() ?? false;
  const { play } = useSound();
  const announce = useAnnounce();
  const [state, setState] = useState<MatchState | null>(null);

  if (!state) {
    return (
      <div className="flex flex-col gap-5">
        <KidsHeader title="Play together" onBack={onBack} focusKey="together" />
        <p className="m-0 text-lg font-semibold">Pass the phone and take turns. No chat, no strangers: just you and someone next to you.</p>
        {(
          [
            ['coop', '🚢', 'Team Ark', 'Work together! Every right answer brings an animal into the ark.'],
            ['match', '🤝', 'Friendly match', 'Take turns answering. Cheer for each other!'],
          ] as const
        ).map(([mode, emoji, title, text]) => (
          <motion.button
            key={mode}
            type="button"
            data-testid={`mode-${mode}`}
            className="card flex items-center gap-4 p-5 text-left"
            whileTap={reduced ? undefined : { scale: 0.96 }}
            onClick={() => setState(startMatch(mode as Mode, QUESTIONS.length))}
          >
            <span aria-hidden="true" className="text-5xl">
              {emoji}
            </span>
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
    setState(next);
  };

  const title = state.mode === 'coop' ? 'Team Ark' : 'Friendly match';
  return (
    <div className="flex flex-col gap-4">
      <KidsHeader title={title} onBack={() => setState(null)} focusKey={`together-${state.mode}`} />
      <Confetti show={state.finished} />

      {state.mode === 'coop' ? (
        <div className="card flex flex-col gap-2 p-4" aria-label={`${state.team} of ${state.goal} animals in the ark`}>
          <p className="m-0 font-bold">
            Ark: {state.team} of {state.goal}
          </p>
          <div className="flex min-h-12 flex-wrap items-center gap-1 text-3xl" aria-hidden="true">
            <span>🚢</span>
            <AnimatePresence>
              {['🦁', '🐘', '🦒', '🐼', '🐧', '🐢'].slice(0, state.team).map((a) => (
                <motion.span key={a} initial={reduced ? undefined : { scale: 0, y: -30 }} animate={{ scale: 1, y: 0 }}>
                  {a}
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
              <p className="m-0 text-2xl font-black">{'⭐'.repeat(state.scores[i]) || '–'}</p>
            </div>
          ))}
        </div>
      )}

      {state.finished ? (
        <section className="card flex flex-col items-center gap-3 p-6 text-center" role="status">
          <span aria-hidden="true" className="text-6xl">
            {state.mode === 'coop' ? '🌈' : '🤗'}
          </span>
          <p className="m-0 text-2xl font-black">
            {state.mode === 'coop' ? 'The ark is full! Great teamwork!' : 'Great game! Give each other a high five!'}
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
            <p className="m-0 font-bold text-brand-700" data-testid="turn">
              {PLAYERS[state.player]}’s turn
            </p>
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
                  <span aria-hidden="true" className="text-2xl">
                    {c.emoji}
                  </span>
                  {c.text}
                </motion.button>
              ))}
            </div>
            {state.last && (
              <p className="m-0 font-bold" data-testid="together-feedback">
                {state.last.right ? '🎉 Yes! That’s right!' : '💛 Good try!'} <span className="font-semibold">({q.ref})</span>
              </p>
            )}
          </motion.section>
        </AnimatePresence>
      )}
    </div>
  );
}
