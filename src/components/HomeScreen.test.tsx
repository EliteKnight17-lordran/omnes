import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { HomeScreen } from './HomeScreen';
import { SoundProvider } from './Sound';
import { createProgressStore, type StorageLike } from '../progress/progressStore';
import type { Story, StoryIndexEntry } from '../content/types';
import type { ProgressRecord } from '../progress/progress';

function memoryStorage(): StorageLike {
  const data = new Map<string, string>();
  return {
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
  };
}

function makeStory(id: string, title: string, ref: string): Story {
  return {
    id,
    title,
    scriptureReference: ref,
    scenes: [{ id: 's1', type: 'narration', text: 'Hello.', illustration: '🐑' }],
    reflection: {
      question: 'Q?',
      prayer: 'P',
      memoryVerse: { text: 'V', reference: 'R 1:1' },
      familyChallenge: 'C',
    },
  };
}

const index: StoryIndexEntry[] = [
  { id: 'a', file: 'a.json' },
  { id: 'b', file: 'b.json' },
];
const stories = [makeStory('a', 'Story A', 'Ref 1'), makeStory('b', 'Story B', 'Ref 2')];
const empty: ProgressRecord = { badges: [], soundOn: false };

function renderHome(
  props: Partial<React.ComponentProps<typeof HomeScreen>> = {},
  onOpenStory = vi.fn(),
) {
  render(
    <SoundProvider store={createProgressStore(() => memoryStorage())}>
      <HomeScreen
        index={index}
        stories={stories}
        progress={empty}
        onOpenStory={onOpenStory}
        {...props}
      />
    </SoundProvider>,
  );
  return onOpenStory;
}

describe('HomeScreen', () => {
  it('shows the title and a Start Adventure button', () => {
    renderHome();
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Bible Story Quest');
    expect(screen.getByRole('button', { name: 'Start Adventure' })).toBeTruthy();
  });

  it('Start Adventure opens the first story when no badges are earned', () => {
    const onOpen = renderHome();
    fireEvent.click(screen.getByRole('button', { name: 'Start Adventure' }));
    expect(onOpen).toHaveBeenCalledWith('a');
  });

  it('opens an unlocked card when activated', () => {
    const onOpen = renderHome();
    fireEvent.click(screen.getAllByTestId('story-card')[0]);
    expect(onOpen).toHaveBeenCalledWith('a');
  });

  it('locked card names the prerequisite and ignores activation', () => {
    const onOpen = renderHome();
    const locked = screen.getAllByTestId('story-card')[1];
    expect(within(locked).getByTestId('story-lock').textContent).toContain('Story A');
    expect(locked.getAttribute('aria-disabled')).toBe('true');
    fireEvent.click(locked);
    expect(onOpen).not.toHaveBeenCalled();
  });

  it('shows a text Badge on a completed story and unlocks the next one', () => {
    const onOpen = renderHome({
      progress: { badges: [{ storyId: 'a', completedAt: '2024-01-01T00:00:00.000Z' }], soundOn: false },
    });
    const cards = screen.getAllByTestId('story-card');
    expect(within(cards[0]).getByTestId('story-badge').textContent).toContain('Badge earned');
    expect(within(cards[1]).queryByTestId('story-badge')).toBeNull();
    expect(within(cards[1]).queryByTestId('story-lock')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Start Adventure' }));
    expect(onOpen).toHaveBeenCalledWith('b');
  });

  it('skips index entries whose story failed to load', () => {
    renderHome({ stories: [stories[1]] });
    const cards = screen.getAllByTestId('story-card');
    expect(cards).toHaveLength(1);
    expect(cards[0].textContent).toContain('Story B');
    expect(screen.queryByText('Story A')).toBeNull();
  });

  it('shows a friendly message when no stories are available', () => {
    renderHome({ stories: [] });
    expect(screen.queryAllByTestId('story-card')).toHaveLength(0);
    expect(screen.getByRole('status').textContent).toContain('No stories');
  });
});
