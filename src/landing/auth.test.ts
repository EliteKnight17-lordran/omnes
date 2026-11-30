import { beforeEach, describe, expect, it } from 'vitest';
import { continueAsGuest, loadSession, login, logout, register } from './auth';

describe('demo login', () => {
  beforeEach(() => localStorage.clear());

  it('registers, logs out, and logs back in; wrong password is refused', async () => {
    expect(await register('ana', 'secret1')).toBeNull();
    expect(loadSession()).toEqual({ user: 'ana', guest: false });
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
});
