import { motion, useReducedMotion } from 'framer-motion';
import { Sheep3D } from '../Sheep3D';
import { ACHIEVEMENTS, stageFor, type PetState } from './pet';

/** The pet lamb card on the kids' home: it grows with every win. */
export function PetLamb({ pet, justGrew = false }: { pet: PetState; justGrew?: boolean }) {
  const reduced = useReducedMotion() ?? false;
  const st = stageFor(pet.wins);
  const size = 70 + st.index * 14;
  const earned = ACHIEVEMENTS.filter((a) => a.earned(pet));
  return (
    <section className="card flex items-center gap-4 p-4" aria-label="My pet lamb" data-testid="pet">
      <motion.div
        className="grid shrink-0 place-items-center"
        style={{ width: 150, height: 150 }}
        animate={reduced ? undefined : justGrew ? { scale: [1, 1.25, 1], rotate: [0, -6, 6, 0] } : { y: [0, -6, 0] }}
        transition={justGrew ? { duration: 0.8 } : { duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
      >
        <Sheep3D size={size} />
      </motion.div>
      <div className="flex min-w-0 flex-col gap-1">
        <p className="m-0 text-xl font-black">{st.name}</p>
        <p className="m-0 font-semibold" data-testid="pet-wins">
          {pet.wins} wins{st.toNext ? ` · ${st.toNext} more to grow` : ' · fully grown!'}
        </p>
        <p className="m-0 font-semibold">
          {pet.streak > 1 ? `${pet.streak} days in a row!` : pet.wins ? 'Play tomorrow to start a streak' : 'Win a game to feed your lamb'}
        </p>
        {earned.length > 0 && (
          <ul className="m-0 flex list-none flex-wrap gap-1 p-0" aria-label="Achievements">
            {earned.map((a) => (
              <li key={a.id} className="rounded-full border-2 border-ink bg-[#ffe3a3] px-2 text-[1rem] font-bold" title={a.text}>
                {a.title}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
