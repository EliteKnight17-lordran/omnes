import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { SoundProvider, SoundToggle, playSound, useSound } from './Sound';
import { createProgressStore, type StorageLike } from '../progress/progressStore';

function memoryStorage(): StorageLike {
  const data = new Map<string, string>();
  return {
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
  };
}

describe('sound', () => {
  it('playSound is silent when off and plays when on', () => {
    const player = vi.fn();
    playSound(false, 'tap', player);
    expect(player).not.toHaveBeenCalled();
    playSound(true, 'tap', player);
    expect(player).toHaveBeenCalledWith('tap');
  });

  it('defaults to off, toggles aria-pressed, and persists', () => {
    const storage = memoryStorage();
    const store = createProgressStore(() => storage);
    const { unmount } = render(
      <SoundProvider store={store}>
        <SoundToggle />
      </SoundProvider>,
    );
    const button = screen.getByRole('button', { name: 'Sound' });
    expect(button.getAttribute('aria-pressed')).toBe('false');
    fireEvent.click(button);
    expect(button.getAttribute('aria-pressed')).toBe('true');
    expect(store.load().soundOn).toBe(true);
    unmount();

    // Restored on next start.
    render(
      <SoundProvider store={createProgressStore(() => storage)}>
        <SoundToggle />
      </SoundProvider>,
    );
    expect(screen.getByRole('button', { name: 'Sound' }).getAttribute('aria-pressed')).toBe('true');
  });

  it('play from context makes no audio call while off', () => {
    const player = vi.fn();
    function Probe() {
      const { play } = useSound();
      return <button onClick={() => play('success')}>go</button>;
    }
    render(
      <SoundProvider store={createProgressStore(() => memoryStorage())} player={player}>
        <Probe />
      </SoundProvider>,
    );
    fireEvent.click(screen.getByText('go'));
    expect(player).not.toHaveBeenCalled();
  });
});
