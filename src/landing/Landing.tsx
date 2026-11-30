import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { saveAudience } from '../weekly/app/audience';
import { go, href } from '../weekly/app/router';
import {
  TECH_TEAM_CODE,
  continueAsGuest,
  grownUpAccess,
  loadSession,
  login,
  logout,
  register,
  type AccountKind,
  type Session,
} from './auth';
import { isGateAnswer, makeGateQuestion } from './gate';
import { useFocusHeading } from '../components/useFocusHeading';
import { Sparkles } from '../kids/Sparkles';
import { Icon, IconBadge, type IconName } from '../icons/Icon';

type Section = 'kids' | 'adults' | 'access' | 'tech';

const SECTIONS: { id: Section; icon: IconName; title: string; text: string; color: string; tab?: string }[] = [
  { id: 'kids', icon: 'child', title: 'Kids', text: 'Bible stories, games, and play together', color: '#ffe3a3' },
  { id: 'adults', icon: 'adult', title: 'Adults', text: 'Verse of the week, devotional, grow with a mentor', color: '#d9ead0', tab: 'today' },
  { id: 'access', icon: 'access', title: 'Accessibility', text: 'For people with disabilities: deaf, blind or low vision, hard to read, or hard to move. Live captions, big text, read aloud, calm mode.', color: '#d5e6ee', tab: 'today' },
  { id: 'tech', icon: 'tech', title: 'Tech team', text: 'Run live captions and cues on Sunday', color: '#e6dcf3', tab: 'live' },
];

/** Opens the grown-ups' app (Kasama design) on the right tab. Guests get the locked version. */
function openGrownUps(tab: string, who: Section, session: Session | null) {
  const guest = !session || session.guest ? '&guest=1' : '';
  window.location.href = `/kasama.html?tab=${tab}&who=${who}${guest}`;
}

function AuthCard({ onDone }: { onDone: (s: Session) => void }) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [user, setUser] = useState('');
  const [pass, setPass] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [kind, setKind] = useState<AccountKind | null>(null);
  const [gateQ, setGateQ] = useState(() => makeGateQuestion());
  const [gatePassed, setGatePassed] = useState(false);
  const [teamCode, setTeamCode] = useState('');
  const needsGate = kind === 'adults' || kind === 'access';

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'register' && kind === null) {
      setError('Please choose who this account is for.');
      return;
    }
    if (mode === 'register' && needsGate && !gatePassed) {
      setError('Please answer the grown-up question first.');
      return;
    }
    setBusy(true);
    const err = mode === 'login' ? await login(user, pass) : await register(user, pass, kind ?? 'kids', teamCode);
    setBusy(false);
    if (err) setError(err);
    else onDone(loadSession()!);
  };

  return (
    <section className="card flex flex-col gap-3 p-5" aria-label="Log in or register">
      <div className="grid grid-cols-2 gap-2" role="tablist" aria-label="Account">
        {(['login', 'register'] as const).map((m) => (
          <button
            key={m}
            type="button"
            role="tab"
            aria-selected={mode === m}
            className={mode === m ? 'btn' : 'btn-secondary'}
            onClick={() => {
              setMode(m);
              setError('');
            }}
          >
            {m === 'login' ? 'Log in' : 'Register'}
          </button>
        ))}
      </div>
      <form className="flex flex-col gap-3" onSubmit={submit}>
        <label className="flex flex-col gap-1 font-bold">
          Username
          <input
            className="min-h-12 rounded-xl border-[2.5px] border-ink bg-white px-3 text-lg"
            value={user}
            onChange={(e) => setUser(e.target.value)}
            autoComplete="username"
            required
          />
        </label>
        <label className="flex flex-col gap-1 font-bold">
          Password
          <input
            type="password"
            className="min-h-12 rounded-xl border-[2.5px] border-ink bg-white px-3 text-lg"
            value={pass}
            onChange={(e) => setPass(e.target.value)}
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            required
          />
        </label>
        {mode === 'register' && (
          <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
            <legend className="mb-1 font-bold">Who is this account for?</legend>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  ['kids', 'child', 'A kid', 'Under 18'],
                  ['adults', 'adult', 'A grown-up', 'Parent, teacher, pastor'],
                  ['access', 'access', 'Accessibility', 'I have a disability (hearing, sight, reading, moving)'],
                  ['tech', 'tech', 'Tech team', 'I run Sunday’s live tools'],
                ] as const
              ).map(([value, icon, label, sub]) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={kind === value}
                  data-testid={`register-${value}`}
                  className={`${kind === value ? 'btn' : 'btn-secondary'} flex flex-col items-center gap-1 px-2 py-3 text-center`}
                  onClick={() => {
                    setKind(value);
                    setError('');
                  }}
                >
                  <Icon name={icon} size={26} />
                  <span>{label}</span>
                  <span className="text-[1rem] font-semibold leading-tight">{sub}</span>
                </button>
              ))}
            </div>
            {needsGate && !gatePassed && (
              <div className="flex flex-col gap-2 rounded-2xl border-2 border-dashed border-ink p-3" data-testid="register-gate">
                <p className="m-0 font-bold">
                  Grown-up check: what is {gateQ.a} × {gateQ.b}?
                </p>
                <div className="grid grid-cols-4 gap-2">
                  {gateQ.choices.map((c) => (
                    <button
                      key={c}
                      type="button"
                      className="btn-secondary px-1"
                      onClick={() => {
                        if (isGateAnswer(gateQ, c)) {
                          setGatePassed(true);
                          setError('');
                        } else {
                          setGateQ(makeGateQuestion());
                          setError('Not quite. Here is a new one.');
                        }
                      }}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {needsGate && gatePassed && (
              <p className="m-0 font-bold" data-testid="register-gate-ok">
                <Icon name="medal" size={20} className="mr-1 inline" /> Grown-up check done.
              </p>
            )}
            {kind === 'tech' && (
              <label className="flex flex-col gap-1 font-bold">
                Church team code
                <input
                  className="min-h-12 rounded-xl border-[2.5px] border-ink bg-white px-3 text-lg"
                  value={teamCode}
                  onChange={(e) => setTeamCode(e.target.value)}
                  autoComplete="off"
                  data-testid="register-team-code"
                />
                <span className="text-[1rem] font-semibold text-[#5a4a3a]">
                  Your tech lead gives you this. Demo code: {TECH_TEAM_CODE}
                </span>
              </label>
            )}
            <p className="m-0 text-[1rem] font-semibold text-[#5a4a3a]">
              We only save which section is yours, never a birthday or disability details. After this, Omnes opens
              straight to your section.
            </p>
          </fieldset>
        )}
        {error && (
          <p role="alert" className="m-0 font-bold text-brand-700">
            {error}
          </p>
        )}
        <button type="submit" className="btn" disabled={busy}>
          {mode === 'login' ? 'Log in' : 'Create account'}
        </button>
        <p className="m-0 text-[1rem] font-semibold text-[#5a4a3a]">
          Demo: your account stays on this phone only. No email or real name needed.
        </p>
      </form>
      <div className="ornament" aria-hidden="true">
        or
      </div>
      <button
        type="button"
        className="btn-secondary"
        data-testid="guest"
        onClick={() => {
          continueAsGuest();
          onDone(loadSession()!);
        }}
      >
        Continue as guest
      </button>
    </section>
  );
}

/** "Ask a grown-up": a times-table question before the Adults, Accessibility, and Tech team sections. */
function GrownUpGate({ onPass, onCancel }: { onPass: () => void; onCancel: () => void }) {
  const [q, setQ] = useState(() => makeGateQuestion());
  const [wrong, setWrong] = useState(false);
  const ref = useFocusHeading<HTMLHeadingElement>('gate');
  return (
    <motion.div
      className="fixed inset-0 z-40 grid place-items-center bg-[rgba(42,33,25,0.55)] p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="gate-title"
        className="card flex w-full max-w-sm flex-col gap-3 p-5"
        initial={{ scale: 0.85, y: 20 }}
        animate={{ scale: 1, y: 0 }}
      >
        <h2 id="gate-title" ref={ref} className="m-0 text-2xl font-black">
          Grown-ups only
        </h2>
        <p className="m-0 text-lg">
          Please ask a grown-up. What is <strong>{q.a} × {q.b}</strong>?
        </p>
        <div className="grid grid-cols-2 gap-2">
          {q.choices.map((c) => (
            <button
              key={c}
              type="button"
              className="btn-secondary text-xl"
              onClick={() => {
                if (isGateAnswer(q, c)) onPass();
                else {
                  setWrong(true);
                  setQ(makeGateQuestion());
                }
              }}
            >
              {c}
            </button>
          ))}
        </div>
        {wrong && (
          <p role="status" className="m-0 font-bold">
            Let’s ask a grown-up to help. Here is a new one.
          </p>
        )}
        <button type="button" className="btn-secondary" onClick={onCancel}>
          Back
        </button>
      </motion.div>
    </motion.div>
  );
}

/** First screen of Omnes: log in or continue as guest, then pick one of four sections. */
export function Landing() {
  const reduced = useReducedMotion() ?? false;
  const [session, setSession] = useState<Session | null>(loadSession);
  const [gateFor, setGateFor] = useState<Section | null>(null);
  const headingRef = useFocusHeading<HTMLHeadingElement>(session ? 'sections' : 'auth');

  const [childNote, setChildNote] = useState(false);
  /** A registered person sees only their own section. Guests see all four. */
  const mine = session && !session.guest ? session.kind : undefined;
  const choose = (id: Section) => {
    if (id === 'kids') {
      saveAudience('children');
      go(href.stories());
      return;
    }
    openSection(id, session);
  };
  /** Opens a section for this session (the grown-up check already passed if needed). */
  const openSection = (id: Section, sess: Session | null) => {
    if (id === 'kids') {
      saveAudience('children');
      go(href.stories());
      return;
    }
    const access = grownUpAccess(sess);
    const s = SECTIONS.find((x) => x.id === id)!;
    if (access === 'open') openGrownUps(s.tab!, s.id, sess);
    else if (access === 'child') setChildNote(true);
    else setGateFor(id);
  };

  return (
    <div className="relative mx-auto flex min-h-screen w-full max-w-md flex-col gap-5 p-4">
      <Sparkles count={10} />
      <header className="flex items-center justify-between gap-2">
        <span className="text-2xl font-black">
          <Icon name="cross" size={24} className="mr-1 inline align-[-3px]" />
          Omnes
        </span>
        {session && (
          <button
            type="button"
            className="btn-secondary px-3 text-base"
            onClick={() => {
              logout();
              setSession(null);
            }}
          >
            {session.guest ? 'Guest · Log in' : `${session.user} · Log out`}
          </button>
        )}
      </header>

      <div>
        <h1 ref={headingRef} className="m-0 text-4xl font-black leading-tight">
          {mine ? 'Welcome back!' : session ? 'Who is using Omnes?' : 'Welcome!'}
        </h1>
        <p className="m-0 mt-1 text-lg font-semibold text-[#5a4a3a]">
          <em>Ut omnes unum sint</em>: that they may all be one. (John 17:21)
        </p>
        <details className="mt-2 rounded-2xl border-2 border-ink bg-[#fff4dc] px-4 py-2" data-testid="why-omnes">
          <summary className="cursor-pointer text-lg font-black">Why the name Omnes?</summary>
          <p className="m-0 mt-2 text-[1rem] font-semibold leading-snug">
            <strong>Omnes</strong> is Latin for <strong>“all”</strong>. It comes from Jesus’ prayer for His Church:
            “that they may all be one.” One app for all of God’s people: kids, grown-ups, people with disabilities, and
            the tech team who serves at church. Nobody is left at the door, and on Sunday we all meet in the same story.
          </p>
        </details>
      </div>

      {!session ? (
        <AuthCard
          onDone={(s) => {
            setSession(s);
            // A registered person goes straight to their own section.
            if (!s.guest && s.kind) openSection(s.kind, s);
          }}
        />
      ) : (
        <motion.ul
          className="m-0 grid list-none grid-cols-2 gap-3 p-0"
          initial={reduced ? undefined : 'hidden'}
          animate={reduced ? undefined : 'show'}
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.08 } } }}
        >
          {SECTIONS.filter((s) => !mine || s.id === mine).map((s) => (
            <motion.li
              key={s.id}
              variants={{ hidden: { opacity: 0, y: 20, scale: 0.9 }, show: { opacity: 1, y: 0, scale: 1 } }}
            >
              <motion.button
                type="button"
                data-testid={`section-${s.id}`}
                onClick={() => choose(s.id)}
                className="flex h-full min-h-44 w-full flex-col items-start gap-1 rounded-3xl border-[2.5px] border-ink p-4 text-left"
                style={{ background: s.color, boxShadow: '0 5px 0 #2a2119' }}
                whileHover={reduced ? undefined : { y: -4 }}
                whileTap={reduced ? undefined : { scale: 0.95, y: 3 }}
              >
                <IconBadge name={s.icon} />
                <span className="break-words text-xl font-black sm:text-2xl">{s.title}</span>
                <span className="text-[1rem] font-semibold leading-snug">{s.text}</span>
                {s.id !== 'kids' && (
                  <span className="mt-auto text-[1rem] font-bold">
                    <Icon name="lock" size={18} className="mr-1 inline" />
                    Grown-ups
                  </span>
                )}
              </motion.button>
            </motion.li>
          ))}
        </motion.ul>
      )}

      {session?.guest && (
        <p className="m-0 text-center font-semibold">
          You are a guest: you can open every section. Log in to use Grow and save your journal.
        </p>
      )}

      {childNote && (
        <p role="status" data-testid="child-note" className="card m-0 p-4 text-lg font-bold">
          This part is for grown-ups. You are logged in as a child, so try the Kids Bible!
        </p>
      )}
      <AnimatePresence>
        {gateFor && (
          <GrownUpGate
            onCancel={() => setGateFor(null)}
            onPass={() => {
              const s = SECTIONS.find((x) => x.id === gateFor)!;
              setGateFor(null);
              openGrownUps(s.tab!, s.id, session);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
