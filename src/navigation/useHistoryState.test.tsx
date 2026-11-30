import { afterEach, describe, expect, it } from 'vitest';
import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
import { useHistoryState } from './useHistoryState';

afterEach(cleanup);

function Probe({ k, mode }: { k: string; mode: 'merge' | 'reset' }) {
  const [value, setValue] = useHistoryState<number>(k, 0, mode);
  return (
    <button type="button" onClick={() => setValue(value + 1)}>
      value {value}
    </button>
  );
}

describe('useHistoryState', () => {
  it('pushes a history entry on set and restores the previous value on Back', async () => {
    render(<Probe k="n" mode="merge" />);
    act(() => screen.getByRole('button').click());
    act(() => screen.getByRole('button').click());
    expect(screen.getByRole('button')).toHaveTextContent('value 2');
    expect(window.history.state).toMatchObject({ n: 2 });

    act(() => window.history.back());
    await waitFor(() => expect(screen.getByRole('button')).toHaveTextContent('value 1'));
  });

  it('reset mode drops other keys so a new screen does not inherit old state', () => {
    window.history.replaceState({ scene: 3 }, '');
    render(<Probe k="view" mode="reset" />);
    act(() => screen.getByRole('button').click());
    expect(window.history.state).toEqual({ view: 1 });
  });

  it('merge mode keeps other keys', () => {
    window.history.replaceState({ view: 'player' }, '');
    render(<Probe k="scene" mode="merge" />);
    act(() => screen.getByRole('button').click());
    expect(window.history.state).toEqual({ view: 'player', scene: 1 });
  });

  it('never changes the URL, so hash routes keep working', () => {
    const before = window.location.href;
    render(<Probe k="n" mode="merge" />);
    act(() => screen.getByRole('button').click());
    expect(window.location.href).toBe(before);
  });
});
