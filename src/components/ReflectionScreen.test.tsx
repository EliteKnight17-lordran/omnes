import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import fc from 'fast-check';
import { ReflectionScreen } from './ReflectionScreen';

afterEach(cleanup);

const text = fc.string({ minLength: 1, maxLength: 80 });
const reflectionArb = fc.record({
  question: text,
  prayer: text,
  memoryVerse: fc.record({ text, reference: text }),
  familyChallenge: text,
});

const noopStore = { awardBadge: () => undefined } as never;

function paragraphs(testId: string): string[] {
  return Array.from(screen.getByTestId(testId).querySelectorAll('p')).map((p) => p.textContent ?? '');
}

describe('ReflectionScreen', () => {
  /**
   * Property 17: Reflection content is rendered verbatim from the Story_File
   * **Validates: Requirements 7.2**
   */
  it('renders question, prayer, verse with reference, and challenge exactly as given', () => {
    fc.assert(
      fc.property(reflectionArb, (reflection) => {
        const { unmount } = render(
          <ReflectionScreen storyId="s" reflection={reflection} onFinish={() => undefined} store={noopStore} />,
        );
        expect(paragraphs('reflection-question')).toEqual([reflection.question]);
        expect(paragraphs('reflection-prayer')).toEqual([reflection.prayer]);
        expect(paragraphs('reflection-verse')).toEqual([
          reflection.memoryVerse.text,
          reflection.memoryVerse.reference,
        ]);
        expect(paragraphs('reflection-challenge')).toEqual([reflection.familyChallenge]);
        unmount();
      }),
      { numRuns: 100 },
    );
  });
});
