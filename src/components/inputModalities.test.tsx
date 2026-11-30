import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, act, cleanup } from '@testing-library/react';
import { SheepHerdingGame } from '../games/SheepHerdingGame';
import { StoneCollectingGame } from './StoneCollectingGame';
import { ChoicePrompt } from './ChoicePrompt';
import { SlingAimingGame } from './SlingAimingGame';
import type { ChoiceOption } from '../content/types';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('SheepHerdingGame input modalities (Req 3.2-3.4, 11.1)', () => {
  const setup = () => {
    const onComplete = vi.fn();
    render(<SheepHerdingGame sheepCount={2} onComplete={onComplete} />);
    const flock = screen.getByTestId('flock-area');
    flock.getBoundingClientRect = () =>
      ({ left: 0, top: 500, right: 400, bottom: 600, width: 400, height: 100 }) as DOMRect;
    return { flock, onComplete };
  };

  it('click (tap-then-tap) places a sheep in the flock', () => {
    const { flock } = setup();
    fireEvent.click(screen.getByTestId('sheep-1'));
    expect(screen.getByTestId('sheep-1')).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(flock);
    expect(screen.queryByTestId('sheep-1')).toBeNull();
    expect(screen.getByTestId('flock-count')).toHaveTextContent('1 of 2');
  });

  it('keyboard Enter/Space on a focused button (native click) places a sheep', () => {
    const { flock } = setup();
    // Native buttons turn Enter/Space into click; user-event is not required for that contract.
    const sheep = screen.getByTestId('sheep-1');
    sheep.focus();
    expect(sheep).toHaveFocus();
    fireEvent.click(sheep);
    flock.focus();
    expect(flock).toHaveFocus();
    fireEvent.click(flock);
    expect(screen.getByTestId('flock-count')).toHaveTextContent('1 of 2');
  });

  it('pointer drag onto the flock gives the same result', () => {
    setup();
    const sheep = screen.getByTestId('sheep-1');
    fireEvent.pointerDown(sheep, { clientX: 10, clientY: 10, pointerId: 1, button: 0 });
    fireEvent.pointerMove(sheep, { clientX: 100, clientY: 540, pointerId: 1 });
    fireEvent.pointerUp(sheep, { clientX: 100, clientY: 540, pointerId: 1 });
    expect(screen.queryByTestId('sheep-1')).toBeNull();
    expect(screen.getByTestId('flock-count')).toHaveTextContent('1 of 2');
  });

  it('pointer drag released outside the flock returns the sheep to the field', () => {
    setup();
    const sheep = screen.getByTestId('sheep-1');
    fireEvent.pointerDown(sheep, { clientX: 10, clientY: 10, pointerId: 1, button: 0 });
    fireEvent.pointerMove(sheep, { clientX: 100, clientY: 100, pointerId: 1 });
    fireEvent.pointerUp(sheep, { clientX: 100, clientY: 100, pointerId: 1 });
    expect(screen.getByTestId('sheep-1')).toBeInTheDocument();
    expect(screen.getByTestId('flock-count')).toHaveTextContent('0 of 2');
  });

  it('completes through mixed modalities', () => {
    const { flock, onComplete } = setup();
    fireEvent.click(screen.getByTestId('sheep-1'));
    fireEvent.click(flock);
    const s2 = screen.getByTestId('sheep-2');
    fireEvent.pointerDown(s2, { clientX: 10, clientY: 10, pointerId: 1, button: 0 });
    fireEvent.pointerMove(s2, { clientX: 100, clientY: 540, pointerId: 1 });
    fireEvent.pointerUp(s2, { clientX: 100, clientY: 540, pointerId: 1 });
    expect(onComplete).toHaveBeenCalledTimes(1);
  });
});

describe('StoneCollectingGame input modalities (Req 5.2, 5.3, 11.1)', () => {
  const setup = () => {
    const onComplete = vi.fn();
    render(<StoneCollectingGame requiredStones={2} distractionCount={1} onComplete={onComplete} />);
    return onComplete;
  };
  const count = () => screen.getByTestId('pouch-count');

  it('click collects a stone', () => {
    setup();
    fireEvent.click(screen.getByTestId('stone-1'));
    expect(count()).toHaveTextContent('1 of 2');
  });

  it('keyboard Enter and Space collect a stone', () => {
    setup();
    fireEvent.keyDown(screen.getByTestId('stone-1'), { key: 'Enter' });
    expect(count()).toHaveTextContent('1 of 2');
    fireEvent.keyDown(screen.getByTestId('stone-2'), { key: ' ' });
    expect(count()).toHaveTextContent('2 of 2');
  });

  it('pointer drag collects a stone', () => {
    setup();
    const stone = screen.getByTestId('stone-1');
    fireEvent.pointerDown(stone, { clientX: 0, clientY: 0, pointerId: 1 });
    fireEvent.pointerUp(stone, { clientX: 50, clientY: 50, pointerId: 1 });
    expect(count()).toHaveTextContent('1 of 2');
  });

  it('every modality ignores distractions and shows a hint, and completes when full', () => {
    const onComplete = setup();
    const d = screen.getByTestId('distraction-1');
    fireEvent.click(d);
    fireEvent.keyDown(d, { key: 'Enter' });
    expect(count()).toHaveTextContent('0 of 2');
    expect(screen.getByTestId('stone-message')).toHaveTextContent(/not a smooth stone/);
    fireEvent.click(screen.getByTestId('stone-1'));
    fireEvent.keyDown(screen.getByTestId('stone-2'), { key: ' ' });
    expect(onComplete).toHaveBeenCalledTimes(1);
  });
});

describe('ChoicePrompt input modalities (Req 4.6, 4.7, 11.1)', () => {
  const options: ChoiceOption[] = [
    { id: 'a', text: 'Run away', feedback: 'It is okay to feel scared.', trustsGod: false },
    { id: 'b', text: 'Ask God for help', feedback: 'Yes, God is with us!', trustsGod: true },
  ];

  it('renders options as native buttons, with no score or failure text', () => {
    render(<ChoicePrompt prompt="What would you do?" options={options} onComplete={() => {}} />);
    const buttons = screen.getAllByRole('button');
    expect(buttons).toHaveLength(2);
    buttons.forEach((b) => expect(b.tagName).toBe('BUTTON'));
    fireEvent.click(screen.getByText('Run away'));
    const text = document.body.textContent ?? '';
    expect(text).not.toMatch(/score|points|wrong|incorrect|fail|\blost?\b|game over/i);
    expect(screen.getByTestId('choice-feedback')).toHaveTextContent('It is okay to feel scared.');
    // other options remain selectable
    expect(screen.getByText('Ask God for help')).not.toBeDisabled();
  });

  it('click and keyboard-activation (focus + click) give the same completion', () => {
    const onComplete = vi.fn();
    render(<ChoicePrompt prompt="What would you do?" options={options} onComplete={onComplete} />);
    const b = screen.getByText('Ask God for help');
    b.focus();
    expect(b).toHaveFocus();
    fireEvent.click(b);
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('choice-feedback')).toHaveTextContent('Yes, God is with us!');
  });
});

describe('SlingAimingGame spin and throw (Req 6.2, 6.6, 11.1)', () => {
  /** Auto-spin: every animation frame reports the same time, `ms` after the press. */
  function stubClock(ms: number) {
    vi.spyOn(performance, 'now').mockReturnValue(0);
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
      return window.setTimeout(() => cb(ms), 0) as unknown as number;
    });
    vi.stubGlobal('cancelAnimationFrame', (id: number) => window.clearTimeout(id));
  }

  async function spinFor() {
    await act(async () => {
      vi.advanceTimersByTime(10);
    });
  }

  it('Space spins, then Space lets go; a throw off target misses and can be tried again', async () => {
    vi.useFakeTimers();
    const onComplete = vi.fn();
    render(<SlingAimingGame onComplete={onComplete} />);
    const area = screen.getByTestId('sling-game');
    stubClock(2000);
    fireEvent.keyDown(area, { key: ' ', code: 'Space' });
    await spinFor(); // 1.25 turns from the bottom: the stone is at the side
    fireEvent.keyDown(area, { key: ' ', code: 'Space' });
    expect(onComplete).not.toHaveBeenCalled();
    expect(screen.getByTestId('sling-message')).toHaveTextContent(/Nice try/);
    // misses never block further throws
    expect(screen.getByRole('button', { name: 'Spin the sling' })).toBeEnabled();
    vi.useRealTimers();
  });

  it('letting go at the top, after a full spin, completes the scene', async () => {
    vi.useFakeTimers();
    const onComplete = vi.fn();
    render(<SlingAimingGame onComplete={onComplete} />);
    stubClock(2400);
    fireEvent.click(screen.getByRole('button', { name: 'Spin the sling' }));
    await spinFor(); // 1.5 turns from the bottom: the stone is at the top
    expect(screen.getByTestId('sling-game')).toHaveAttribute('data-on-target', 'true');
    fireEvent.click(screen.getByRole('button', { name: 'Throw the stone' }));
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('goliath')).toHaveAttribute('data-fallen', 'true');
    vi.useRealTimers();
  });

  it('a finger circling David and letting go at the top throws at Goliath', () => {
    const onComplete = vi.fn();
    render(<SlingAimingGame onComplete={onComplete} />);
    const area = screen.getByTestId('sling-game');
    // jsdom puts David's hand at (0, 0). Start below him and circle 1.5 turns.
    fireEvent.pointerDown(area, { clientX: 0, clientY: 50, pointerId: 1, button: 0 });
    for (let i = 1; i <= 54; i++) {
      const a = Math.PI / 2 + (i * 3 * Math.PI) / 54;
      fireEvent.pointerMove(area, { clientX: Math.cos(a) * 50, clientY: Math.sin(a) * 50, pointerId: 1 });
    }
    fireEvent.pointerUp(area, { clientX: 0, clientY: -50, pointerId: 1 });
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it('letting go without a full spin asks the child to spin first', () => {
    const onComplete = vi.fn();
    render(<SlingAimingGame onComplete={onComplete} />);
    const area = screen.getByTestId('sling-game');
    fireEvent.pointerDown(area, { clientX: 0, clientY: -50, pointerId: 1, button: 0 });
    fireEvent.pointerUp(area, { clientX: 0, clientY: -50, pointerId: 1 });
    expect(onComplete).not.toHaveBeenCalled();
    expect(screen.getByTestId('sling-message')).toHaveTextContent(/Spin the sling all the way around/);
  });
});
