/**
 * Demo login for the hackathon. Accounts live only on this device: a username
 * and a SHA-256 hash of the password in localStorage. No email, no name, no
 * server. Guests can open every section but not personal tools (like Grow).
 * Not real security: anyone with the phone can clear it. A real backend comes later.
 */
const ACCOUNTS = 'omnes.accounts';
const SESSION = 'omnes.session';

export interface Session {
  user: string | null;
  guest: boolean;
}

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

export async function register(user: string, password: string): Promise<string | null> {
  const bad = validateUsername(user);
  if (bad) return bad;
  if (password.length < 6) return 'Use a password of at least 6 characters.';
  const accounts = read<Record<string, string>>(ACCOUNTS, {});
  const key = user.toLowerCase();
  if (accounts[key]) return 'That username is taken on this phone. Try logging in.';
  accounts[key] = await hashPassword(user, password);
  write(ACCOUNTS, accounts);
  write(SESSION, { user: key, guest: false });
  return null;
}

export async function login(user: string, password: string): Promise<string | null> {
  const accounts = read<Record<string, string>>(ACCOUNTS, {});
  const key = user.toLowerCase();
  if (!accounts[key] || accounts[key] !== (await hashPassword(user, password))) {
    return 'Username or password is not right. Try again.';
  }
  write(SESSION, { user: key, guest: false });
  return null;
}

export const continueAsGuest = () => write(SESSION, { user: null, guest: true });
export const logout = () => write(SESSION, null);
export const loadSession = (): Session | null => read<Session | null>(SESSION, null);
