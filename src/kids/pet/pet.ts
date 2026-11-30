/**
 * The kids' pet lamb. Every win (a game, a quiz, a story) feeds it, and it grows.
 * Playing on days in a row builds a streak that unlocks achievements.
 * Kind by design: the lamb never shrinks, achievements are never taken away,
 * and a missed day only starts a new streak with a "welcome back".
 * Stored on this device only. Pure rules here; storage at the bottom.
 */
export interface PetState {
  wins: number;
  /** Days in a row with at least one win, counting the last one. */
  streak: number;
  bestStreak: number;
  /** Local date (YYYY-MM-DD) of the last win. */
  lastDay: string | null;
  /** Which animal hatched from the egg. Null until the child picks one. */
  kind: PetKind | null;
}

/** Animals a child can hatch, each with a Bible link told in kid words. */
export const PET_KINDS = {
  sheep: { name: 'Sheep', baby: 'lamb', story: 'Jesus is the Good Shepherd who knows His sheep.' },
  donkey: { name: 'Donkey', baby: 'foal', story: 'A donkey carried Jesus into Jerusalem.' },
  whale: { name: 'Whale', baby: 'calf', story: 'A great fish carried Jonah safely to land.' },
  goat: { name: 'Goat', baby: 'kid', story: 'Goats climbed the hills where David kept his flock.' },
  snake: { name: 'Snake', baby: 'snakelet', story: 'God turned Moses’ staff into a snake to show His power.' },
} as const;
export type PetKind = keyof typeof PET_KINDS;
export const isPetKind = (v: unknown): v is PetKind => typeof v === 'string' && v in PET_KINDS;

export const emptyPet = (): PetState => ({ wins: 0, streak: 0, bestStreak: 0, lastDay: null, kind: null });

export const dayKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

function daysBetween(a: string, b: string) {
  const [ay, am, ad] = a.split('-').map(Number);
  const [by, bm, bd] = b.split('-').map(Number);
  return Math.round((Date.UTC(by, bm - 1, bd) - Date.UTC(ay, am - 1, ad)) / 86_400_000);
}

export function recordWin(s: PetState, now: Date = new Date()): PetState {
  const today = dayKey(now);
  let streak = s.streak;
  if (s.lastDay === null) streak = 1;
  else {
    const gap = daysBetween(s.lastDay, today);
    if (gap === 1) streak += 1;
    else if (gap > 1) streak = 1; // a new streak, nothing lost
  }
  return { ...s, wins: s.wins + 1, streak, bestStreak: Math.max(s.bestStreak, streak), lastDay: today };
}

export const STAGES = ['Newborn lamb', 'Little lamb', 'Playful lamb', 'Strong sheep', 'Big fluffy sheep', 'Shepherd’s champion'];

function stageName(i: number, kind: PetKind) {
  if (kind === 'sheep') return STAGES[i];
  const { name, baby } = PET_KINDS[kind];
  const n = name.toLowerCase();
  return [`Newborn ${baby}`, `Little ${baby}`, `Playful ${baby}`, `Strong ${n}`, `Big happy ${n}`, `Shepherd’s champion`][i];
}

/** Grows every 3 wins, up to the last stage. */
export function stageFor(wins: number, kind: PetKind = 'sheep') {
  const i = Math.min(Math.floor(wins / 3), STAGES.length - 1);
  return { index: i, name: stageName(i, kind), toNext: i === STAGES.length - 1 ? 0 : 3 - (wins % 3) };
}

export interface Achievement {
  id: string;
  title: string;
  text: string;
  earned: (s: PetState) => boolean;
}

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'first', title: 'First steps', text: 'Win your first game', earned: (s) => s.wins >= 1 },
  { id: 'five', title: 'Growing strong', text: 'Win 5 times', earned: (s) => s.wins >= 5 },
  { id: 'ten', title: 'Faithful helper', text: 'Win 10 times', earned: (s) => s.wins >= 10 },
  { id: 'streak3', title: 'Three days with God', text: 'Play 3 days in a row', earned: (s) => s.bestStreak >= 3 },
  { id: 'streak7', title: 'A whole week', text: 'Play 7 days in a row', earned: (s) => s.bestStreak >= 7 },
];

const KEY = 'omnes.pet';
export function loadPet(): PetState {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (v && typeof v.wins === 'number') {
      const p: PetState = { ...emptyPet(), ...v };
      if (!isPetKind(p.kind)) p.kind = v.wins > 0 ? 'sheep' : null; // older saves were always a lamb
      return p;
    }
  } catch {
    /* fall through */
  }
  return emptyPet();
}
function savePet(p: PetState) {
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    /* storage blocked: the pet still grows this session */
  }
  return p;
}
export function feedPet(now: Date = new Date()): PetState {
  const p = loadPet();
  return savePet(recordWin({ ...p, kind: p.kind ?? 'sheep' }, now));
}
/** Hatch (or swap) the pet. Wins, streaks and achievements stay. */
export function choosePet(kind: PetKind): PetState {
  return savePet({ ...loadPet(), kind });
}
