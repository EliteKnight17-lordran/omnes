/**
 * Demo login for the hackathon. Accounts live only on this device: a username
 * and a SHA-256 hash of the password in localStorage. No email, no name, no
 * server. Guests can open every section but not personal tools (like Grow).
 * The account says only whether it belongs to a grown-up (18+) or a child, never a
 * birthday or exact age: grown-ups skip the "ask a grown-up" question, and child
 * accounts cannot open grown-up sections at all. Guests answer the question.
 * Registering also picks the person's section (kids, adults, access, tech), so a
 * logged-in person goes straight there instead of the four-section screen.
 * Grown-up sections are checked at sign-up: a grown-up question for adults and
 * accessibility, and a church team code for the tech team.
 * Not real security: anyone with the phone can clear it. A real backend comes later.
 */
const ACCOUNTS = 'omnes.accounts';
const SESSION = 'omnes.session';

export interface Session {
  user: string | null;
  guest: boolean;
  /** True for a grown-up account, false for a child's. Missing for guests and old accounts. */
  grownUp?: boolean;
  /** The section this account belongs to. Missing for guests and old accounts. */
  kind?: AccountKind;
}

export type AccountKind = 'kids' | 'adults' | 'access' | 'tech';

/**
 * Demo team code for tech team sign-up. A church would set its own code (later on
 * the server); for the hackathon it is shown to judges on the register screen.
 */
export const TECH_TEAM_CODE = 'OMNES';

/** One saved account. Older demo accounts were saved as just the hash string. */
interface Account {
  hash: string;
  grownUp: boolean;
  kind?: AccountKind;
}
type Accounts = Record<string, Account | string>;
const hashOf = (a: Account | string) => (typeof a === 'string' ? a : a.hash);
const grownUpOf = (a: Account | string) => (typeof a === 'string' ? undefined : a.grownUp);
const kindOf = (a: Account | string) => (typeof a === 'string' ? undefined : a.kind);

function read<T>(key: string, fallback: T): T {
  try {
    const v = localStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
}
function write(key: string, value: unknown) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage blocked: the session lasts until the page reloads.
  }
}

export async function hashPassword(user: string, password: string): Promise<string> {
  const data = new TextEncoder().encode(`omnes:${user.toLowerCase()}:${password}`);
  const buf = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');
}

export function validateUsername(user: string): string | null {
  if (!/^[a-zA-Z0-9_.-]{3,20}$/.test(user)) return 'Use 3 to 20 letters or numbers, with no spaces.';
  return null;
}

/**
 * Create an account. `who` is the section (or, for older callers, true for a
 * grown-up and false for a child). Tech team accounts need the team code.
 */
export async function register(
  user: string,
  password: string,
  who: AccountKind | boolean = false,
  teamCode = '',
): Promise<string | null> {
  const kind: AccountKind = typeof who === 'boolean' ? (who ? 'adults' : 'kids') : who;
  const grownUp = kind !== 'kids';
  if (kind === 'tech' && teamCode.trim().toUpperCase() !== TECH_TEAM_CODE) {
    return 'That team code is not right. Ask your church tech lead.';
  }
  const bad = validateUsername(user);
  if (bad) return bad;
  if (password.length < 6) return 'Use a password of at least 6 characters.';
  const accounts = read<Accounts>(ACCOUNTS, {});
  const key = user.toLowerCase();
  if (accounts[key]) return 'That username is taken on this phone. Try logging in.';
  accounts[key] = { hash: await hashPassword(user, password), grownUp, kind };
  write(ACCOUNTS, accounts);
  write(SESSION, { user: key, guest: false, grownUp, kind });
  return null;
}

export async function login(user: string, password: string): Promise<string | null> {
  const accounts = read<Accounts>(ACCOUNTS, {});
  const key = user.toLowerCase();
  const account = accounts[key];
  if (!account || hashOf(account) !== (await hashPassword(user, password))) {
    return 'Username or password is not right. Try again.';
  }
  write(SESSION, { user: key, guest: false, grownUp: grownUpOf(account), kind: kindOf(account) });
  return null;
}

export const continueAsGuest = () => write(SESSION, { user: null, guest: true });
export const logout = () => write(SESSION, null);
/** How a section for grown-ups opens: straight away, after the question, or not for this account. */
export function grownUpAccess(session: Session | null): 'open' | 'ask' | 'child' {
  if (session?.grownUp === true) return 'open';
  if (session && !session.guest && session.grownUp === false) return 'child';
  return 'ask';
}

export const loadSession = (): Session | null => read<Session | null>(SESSION, null);
