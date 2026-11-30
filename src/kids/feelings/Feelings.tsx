import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { FEELINGS, type Feeling } from './feelings';

const INK = '#2a2119';

function Face({ f, size = 44 }: { f: Feeling; size?: number }) {
  const mouth = {
    smile: 'M14 26 Q22 34 30 26',
    frown: 'M14 31 Q22 24 30 31',
    o: '',
    flat: 'M15 29 L29 29',
    wobble: 'M14 29 Q18 26 22 29 Q26 32 30 29',
  }[f.mouth];
  return (
    <svg width={size} height={size} viewBox="0 0 44 44" aria-hidden="true" focusable="false">
      <circle cx="22" cy="22" r="19" fill={f.color} stroke={INK} strokeWidth="2.5" />
      <circle cx="16" cy="18" r="2.4" fill={INK} />
      <circle cx="28" cy="18" r="2.4" fill={INK} />
      {f.mouth === 'o' ? (
        <ellipse cx="22" cy="29" rx="4" ry="5" fill={INK} />
      ) : (
        <path d={mouth} fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
      )}
      {f.id === 'angry' && <path d="M12 12 L19 15 M32 12 L25 15" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />}
      {f.id === 'sad' && <path d="M30 22 q2 4 0 6 q-2 -2 0 -6" fill="#5b9bd5" />}
    </svg>
  );
}

/**
 * "Kumusta ka?" corner on the kids' home: tap a face, read kind words, a Bible
 * line and a short prayer. Nothing is saved or sent anywhere.
 */
export function Feelings() {
  const reduced = useReducedMotion() ?? false;
  const [pick, setPick] = useState<Feeling | null>(null);
  return (
    <section className="card flex flex-col gap-3 p-4" aria-labelledby="feel-title" data-testid="feelings">
      <h2 id="feel-title" className="m-0 text-xl font-black">
        Kumusta ka? <span className="font-bold text-[#5a4a3a]">How are you feeling?</span>
      </h2>
      <ul className="m-0 grid list-none grid-cols-5 gap-2 p-0">
        {FEELINGS.map((f) => (
          <li key={f.id}>
            <motion.button
              type="button"
              data-testid={`feel-${f.id}`}
              aria-pressed={pick?.id === f.id}
              onClick={() => setPick(f)}
              className="flex w-full flex-col items-center gap-0.5 rounded-2xl border-2 px-0.5 py-2 font-bold leading-tight"
              style={{ borderColor: pick?.id === f.id ? INK : 'transparent', background: pick?.id === f.id ? '#fff4dc' : 'transparent' }}
              whileTap={reduced ? undefined : { scale: 0.9 }}
            >
              <Face f={f} />
              <span className="text-[0.95rem]">{f.en}</span>
              <span className="text-[0.72rem] text-[#5a4a3a]">{f.tl}</span>
            </motion.button>
          </li>
        ))}
      </ul>
      <div aria-live="polite">
        <AnimatePresence mode="wait">
          {pick && (
            <motion.div
              key={pick.id}
              className="flex flex-col gap-2 rounded-2xl border-[2.5px] border-ink p-3"
              style={{ background: '#fffaf2' }}
              initial={reduced ? undefined : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? undefined : { opacity: 0 }}
              data-testid="feel-answer"
            >
              <p className="m-0 text-lg font-bold">{pick.comfort}</p>
              <blockquote className="m-0 font-serif text-lg italic">
                “{pick.verse.text}” <span className="not-italic font-sans text-base font-bold">{pick.verse.ref}</span>
              </blockquote>
              <p className="m-0 font-semibold">
                <span className="font-black">Pray: </span>
                {pick.prayer}
              </p>
              {pick.tellGrownUp && (
                <p className="m-0 font-semibold text-[#5a4a3a]">You can also tell a grown-up you trust, like your mom, dad or teacher.</p>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
