import { afterEach, describe, it, expect } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import fc from 'fast-check';
import { StoryPlayer } from './StoryPlayer';
import type { SceneDef, Story } from '../content/types';

afterEach(cleanup);

function makeScene(kind: 'narration' | 'choice', i: number): SceneDef {
  const base = { id: `s${i}`, title: `Scene title ${i}`, text: 'Some words.', illustration: '🐑' };
  if (kind === 'narration') return { ...base, type: 'narration' };
  return {
    ...base,
    type: 'choice',
    prompt: `What would you do ${i}?`,
    options: [
      { id: 'a', text: `Worry ${i}`, feedback: 'Good thinking!', trustsGod: false },
      { id: 'b', text: `Trust God ${i}`, feedback: 'Wonderful!', trustsGod: true },
    ],
  };
}

function makeStory(kinds: Array<'narration' | 'choice'>): Story {
  return {
    id: 'test',
    title: 'Test story',
    scriptureReference: 'Test 1',
    scenes: kinds.map((k, i) => makeScene(k, i)),
    reflection: {
      question: 'q',
      prayer: 'p',
      memoryVerse: { text: 't', reference: 'r' },
      familyChallenge: 'f',
    },
  };
}

/**
 * Feature: bible-story-quest, Property 5: Next-button enabled state tracks scene completion
 * **Validates: Requirements 2.4, 2.5**
 */
describe('StoryPlayer Next button', () => {
  it('is disabled exactly while the scene activity is incomplete', () => {
    fc.assert(
      fc.property(
        fc.array(fc.constantFrom<'narration' | 'choice'>('narration', 'choice'), { minLength: 1, maxLength: 6 }),
        (kinds) => {
          let finished = 0;
          window.history.replaceState(null, '');
          const { unmount } = render(
            <StoryPlayer story={makeStory(kinds)} onHome={() => {}} onFinishScenes={() => finished++} />,
          );
          const next = () => screen.getByRole('button', { name: 'Next' }) as HTMLButtonElement;

          for (let i = 0; i < kinds.length; i++) {
            const needsActivity = kinds[i] === 'choice';
            expect(next().disabled).toBe(needsActivity);
            expect(next().getAttribute('aria-disabled')).toBe(String(needsActivity));

            if (needsActivity) {
              // Clicking Next while incomplete does nothing.
              fireEvent.click(next());
              expect(screen.getByTestId('scene-progress').textContent).toBe(`Scene ${i + 1} of ${kinds.length}`);
              expect(finished).toBe(0);
              // A non-trusting answer does not complete the scene.
              fireEvent.click(screen.getByRole('button', { name: `Worry ${i}` }));
              expect(next().disabled).toBe(true);
              // The trusting answer completes it.
              fireEvent.click(screen.getByRole('button', { name: `Trust God ${i}` }));
            }
            expect(next().disabled).toBe(false);
            expect(next().getAttribute('aria-disabled')).toBe('false');
            fireEvent.click(next());
          }
          expect(finished).toBe(1);
          unmount();
        },
      ),
      { numRuns: 100 },
    );
  });
});
