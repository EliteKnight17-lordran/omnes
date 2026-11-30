import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useSound } from '../../components/Sound';
import { Egg, PetArt } from './PetArt';
import { ACHIEVEMENTS, PET_KINDS, choosePet, stageFor, type PetKind, type PetState } from './pet';

const EGG_COLORS: Record<PetKind, string> = {
  sheep: '#fff4dc',
  donkey: '#e4e0da',
  whale: '#d5e6f6',
  goat: '#f3e6cf',
  snake: '#d9efcf',
};

/**
 * Pick an egg, watch it hatch. Changing pets later keeps every win and badge.
 */
function EggPicker({ onPick, current }: { onPick: (k: PetKind) => void; current: PetKind | null }) {
  const reduced = useReducedMotion() ?? false;
  const { play } = useSound();
  const [hatching, setHatching] = useState<PetKind | null>(null);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const pick = (k: PetKind) => {
    if (hatching) return;
    setHatching(k);
    play('success');
    timer.current = window.setTimeout(() => onPick(k), reduced ? 0 : 1300);
  };
  return (
    <section className="card flex flex-col gap-3 p-4" aria-label="Pick your pet" data-testid="pet-picker">
      <p className="m-0 text-xl font-black">{hatching ? 'It’s hatching!' : current ? 'Pick a new pet' : 'Pick an egg to hatch your pet!'}</p>
      <ul className="m-0 grid list-none grid-cols-5 gap-2 p-0">
        {(Object.keys(PET_KINDS) as PetKind[]).map((k) => (
          <li key={k}>
            <motion.button
              type="button"
              data-testid={`pet-egg-${k}`}
              aria-label={`Hatch a ${PET_KINDS[k].name.toLowerCase()}`}
              onClick={() => pick(k)}
              className="flex w-full flex-col items-center gap-1 rounded-2xl border-2 border-ink bg-white/60 px-1 py-2 font-bold"
              animate={!reduced && hatching === k ? { rotate: [0, -12, 12, -12, 12, 0] } : undefined}
              transition={{ duration: 1.1 }}
              whileTap={reduced ? undefined : { scale: 0.92 }}
            >
              <Egg size={46} color={EGG_COLORS[k]} cracked={hatching === k} />
              <span className="text-[0.95rem]">{PET_KINDS[k].name}</span>
            </motion.button>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** The pet card on the kids' home: pick an egg, then the pet grows with every win. */
export function PetLamb({ pet: initial, justGrew = false }: { pet: PetState; justGrew?: boolean }) {
  const reduced = useReducedMotion() ?? false;
  const [pet, setPet] = useState(initial);
  const [picking, setPicking] = useState(false);
  const [hatched, setHatched] = useState(false);
  if (!pet.kind || picking) {
    return (
      <EggPicker
        current={pet.kind}
        onPick={(k) => {
          setPet(choosePet(k));
          setPicking(false);
          setHatched(true);
        }}
      />
    );
  }
  const kind = pet.kind;
  const st = stageFor(pet.wins, kind);
  const size = 70 + st.index * 14;
  const earned = ACHIEVEMENTS.filter((a) => a.earned(pet));
  return (
    <section className="card flex items-center gap-4 p-4" aria-label={`My pet ${PET_KINDS[kind].name.toLowerCase()}`} data-testid="pet">
      <motion.div
        className="grid shrink-0 place-items-center"
        style={{ width: 150, height: 150 }}
        initial={!reduced && hatched ? { scale: 0.2, opacity: 0 } : undefined}
        animate={reduced ? undefined : justGrew || hatched ? { scale: [1, 1.25, 1], rotate: [0, -6, 6, 0], opacity: 1 } : { y: [0, -6, 0] }}
        transition={justGrew || hatched ? { duration: 0.8 } : { duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
        data-testid={`pet-${kind}`}
      >
        <PetArt kind={kind} size={size} />
      </motion.div>
      <div className="flex min-w-0 flex-col gap-1">
        <p className="m-0 text-xl font-black">{st.name}</p>
        <p className="m-0 font-semibold" data-testid="pet-wins">
          {pet.wins} wins{st.toNext ? ` · ${st.toNext} more to grow` : ' · fully grown!'}
        </p>
        <p className="m-0 font-semibold">
          {pet.streak > 1 ? `${pet.streak} days in a row!` : pet.wins ? 'Play tomorrow to start a streak' : `Win a game to feed your ${PET_KINDS[kind].name.toLowerCase()}`}
        </p>
        <p className="m-0 text-[1rem] font-semibold text-[#5a4a3a]">{PET_KINDS[kind].story}</p>
        {earned.length > 0 && (
          <ul className="m-0 flex list-none flex-wrap gap-1 p-0" aria-label="Achievements">
            {earned.map((a) => (
              <li key={a.id} className="rounded-full border-2 border-ink bg-[#ffe3a3] px-2 text-[1rem] font-bold" title={a.text}>
                {a.title}
              </li>
            ))}
          </ul>
        )}
        <button type="button" className="self-start text-[1rem] font-bold underline" data-testid="pet-change" onClick={() => setPicking(true)}>
          Pick another pet
        </button>
      </div>
    </section>
  );
}
