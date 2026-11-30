import { describe, it, expect } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import { getTransitionProps } from './MotionWrapper';
import { LiveRegionProvider, useAnnounce } from './LiveRegion';
import { useFocusHeading } from './useFocusHeading';

function Announcer() {
  const announce = useAnnounce();
  return <button onClick={() => announce('Sheep 1 of 3')}>go</button>;
}

function Screen({ k }: { k: number }) {
  const ref = useFocusHeading(k);
  return <h2 ref={ref}>Title {k}</h2>;
}

describe('motion helpers', () => {
  it('uses fade-only with no movement under reduced motion', () => {
    const p = getTransitionProps(true);
    expect(p.initial).toEqual({ opacity: 0 });
    expect(p.animate).toEqual({ opacity: 1 });
  });
  it('moves vertically when motion is allowed', () => {
    expect(getTransitionProps(false).initial).toHaveProperty('y');
  });
});

describe('LiveRegion', () => {
  it('announces messages in a polite live region', () => {
    render(
      <LiveRegionProvider>
        <Announcer />
      </LiveRegionProvider>,
    );
    act(() => screen.getByText('go').click());
    const region = screen.getByTestId('live-region');
    expect(region).toHaveAttribute('aria-live', 'polite');
    expect(region.textContent).toContain('Sheep 1 of 3');
  });
});

describe('useFocusHeading', () => {
  it('focuses the heading on mount and when the key changes', () => {
    const { rerender } = render(<Screen k={1} />);
    expect(screen.getByRole('heading')).toHaveFocus();
    (document.activeElement as HTMLElement).blur();
    rerender(<Screen k={2} />);
    expect(screen.getByRole('heading')).toHaveFocus();
  });
});
