import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import fc from 'fast-check';
import { StoryPlayer } from './StoryPlayer';
import type { Story } from '../content/types';

afterEach(cleanup);

function makeStory(k: number): Story {
  return {
    id: 's',
    title: 'Story',
    scriptureReference: 'Ref 1',
    scenes: Array.from({ length: k }, (_, i) => ({
      id: `scene-${i}`,
      title: `Title ${i}`,
      text: `Text ${i}`,
      illustration: '🐑',
      type: 'narration' as const,
    })),
    reflection: {
      question: 'q',
      prayer: 'p',
      memoryVerse: { text: 't', reference: 'r' },
      familyChallenge: 'f',
    },
  };
}

const progress = () => screen.getByTestId('scene-progress').textContent;
const next = () => fireEvent.click(screen.getByRole('button', { name: 'Next' }));
const back = () => fireEvent.click(screen.getByRole('button', { name: 'Back' }));

describe('Property 4: Scene navigation advances and retreats by exactly one', () => {
  /** **Validates: Requirements 2.3, 2.7, 7.1** */
  it('Next advances one scene or finishes on the last; Back retreats one', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.integer({ min: 1, max: 8 }),
        fc.integer({ min: 0, max: 7 }),
        async (k, rawI) => {
          window.history.replaceState(null, '');
          const i = rawI % k;
          const onFinish = vi.fn();
          const onHome = vi.fn();
          render(<StoryPlayer story={makeStory(k)} onHome={onHome} onFinishScenes={onFinish} />);

          for (let n = 0; n < i; n++) next();
          expect(progress()).toBe(`Scene ${i + 1} of ${k}`);

          if (i > 0) {
            back();
            // Back goes through browser history, which updates asynchronously.
            await waitFor(() => expect(progress()).toBe(`Scene ${i} of ${k}`));
            next();
            expect(progress()).toBe(`Scene ${i + 1} of ${k}`);
          } else {
            // On the first Scene, Back returns Home instead of doing nothing.
            back();
            expect(onHome).toHaveBeenCalledTimes(1);
          }

          next();
          if (i + 1 < k) {
            expect(progress()).toBe(`Scene ${i + 2} of ${k}`);
            expect(onFinish).not.toHaveBeenCalled();
          } else {
            expect(onFinish).toHaveBeenCalledTimes(1);
            expect(progress()).toBe(`Scene ${k} of ${k}`);
          }
          cleanup();
        },
      ),
      { numRuns: 40 },
    );
  });
});
