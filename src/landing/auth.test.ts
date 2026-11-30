import { beforeEach, describe, expect, it } from 'vitest';
import { TECH_TEAM_CODE, continueAsGuest, grownUpAccess, hashPassword, loadSession, login, logout, register } from './auth';

describe('demo login', () => {
  beforeEach(() => localStorage.clear());

  it('registers, logs out, and logs back in; wrong password is refused', async () => {
    expect(await register('ana', 'secret1')).toBeNull();
    expect(loadSession()).toEqual({ user: 'ana', guest: false, grownUp: false, kind: 'kids' });
    expect(JSON.stringify(localStorage)).not.toContain('secret1');
    logout();
    expect(loadSession()).toBeNull();
    expect(await login('ana', 'nope123')).toMatch(/not right/);
    expect(await login('ANA', 'secret1')).toBeNull();
  });

  it('refuses short passwords, bad usernames, and taken usernames', async () => {
    expect(await register('ana', '123')).toMatch(/at least 6/);
    expect(await register('a b', 'secret1')).toMatch(/no spaces/);
    await register('ana', 'secret1');
    expect(await register('Ana', 'secret2')).toMatch(/taken/);
  });

  it('guest mode needs no account', () => {
    continueAsGuest();
    expect(loadSession()).toEqual({ user: null, guest: true });
  });

  it('remembers whether an account is a grown-up, and decides the grown-up gate', async () => {
    localStorage.clear();
    expect(await register('mama', 'secret1', true)).toBeNull();
    expect(grownUpAccess(loadSession())).toBe('open');
    expect(await register('junior', 'secret1', false)).toBeNull();
    expect(grownUpAccess(loadSession())).toBe('child');
    expect(await login('mama', 'secret1')).toBeNull();
    expect(loadSession()?.grownUp).toBe(true);
    continueAsGuest();
    expect(grownUpAccess(loadSession())).toBe('ask');
    expect(grownUpAccess(null)).toBe('ask');
  });

  it('still logs in accounts saved before grown-up was recorded', async () => {
    localStorage.clear();
    localStorage.setItem('omnes.accounts', JSON.stringify({ old: await hashPassword('old', 'secret1') }));
    expect(await login('old', 'secret1')).toBeNull();
    expect(grownUpAccess(loadSession())).toBe('ask');
  });

  it('saves the section the person picked; tech team needs the team code', async () => {
    localStorage.clear();
    expect(await register('techie', 'secret1', 'tech', 'wrong')).toMatch(/team code/);
    expect(await register('techie', 'secret1', 'tech', TECH_TEAM_CODE)).toBeNull();
    expect(loadSession()).toMatchObject({ kind: 'tech', grownUp: true });
    expect(await register('lola', 'secret1', 'access')).toBeNull();
    logout();
    expect(await login('lola', 'secret1')).toBeNull();
    expect(loadSession()).toMatchObject({ kind: 'access', grownUp: true });
    expect(grownUpAccess(loadSession())).toBe('open');
  });
});
