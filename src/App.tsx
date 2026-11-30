import { useEffect, useState } from 'react';
import { useHistoryState } from './navigation/useHistoryState';
import type { Story, StoryIndexEntry } from './content/types';
import { loadIndex, loadStory } from './content/contentLoader';
import { ErrorScreen } from './components/ErrorScreen';
import { HomeScreen } from './components/HomeScreen';
import { LiveRegionProvider } from './components/LiveRegion';
import { ReflectionScreen } from './components/ReflectionScreen';
import { SoundProvider } from './components/Sound';
import { StoryPlayer } from './components/StoryPlayer';
import { progressStore } from './progress/progressStore';

export type View =
  | { name: 'home' }
  | { name: 'player'; storyId: string }
  | { name: 'reflection'; storyId: string };

export default function App() {
  // Kept in browser history so the phone's Back button returns to the previous screen.
  const [view, setView] = useHistoryState<View>('view', { name: 'home' }, 'reset');
  const [stories, setStories] = useState<Story[]>([]);
  const [index, setIndex] = useState<StoryIndexEntry[]>([]);
  const [loading, setLoading] = useState(true);

  // Load the Story_Index, then every listed Story_File in index order.
  // Invalid stories are skipped by the Content_Loader (Requirement 9.6).
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const index = await loadIndex();
      const results = await Promise.all(index.map((entry) => loadStory(entry)));
      if (cancelled) return;
      setStories(results.flatMap((r) => (r.ok ? [r.value] : [])));
      // Keep only entries that loaded, so the unlock chain skips invalid stories.
      setIndex(index.filter((_, i) => results[i].ok));
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const goHome = () => setView({ name: 'home' });
  const story =
    view.name === 'home' ? undefined : stories.find((s) => s.id === view.storyId);

  let content;
  if (view.name === 'home') {
    content = (
      <HomeScreen
        index={index}
        stories={stories}
        progress={progressStore.load()}
        loading={loading}
        onOpenStory={(storyId) => setView({ name: 'player', storyId })}
      />
    );
  } else if (!story) {
    // Story failed to load or validate (Requirement 2.9).
    content = loading ? <p role="status">Loading stories…</p> : <ErrorScreen onHome={goHome} />;
  } else if (view.name === 'player') {
    content = (
      <StoryPlayer
        key={story.id}
        story={story}
        onHome={goHome}
        onFinishScenes={() => setView({ name: 'reflection', storyId: story.id })}
      />
    );
  } else {
    content = (
      <ReflectionScreen
        storyId={story.id}
        reflection={story.reflection}
        onFinish={goHome}
      />
    );
  }

  return (
    <SoundProvider>
      <LiveRegionProvider>
        <main className="mx-auto min-h-screen w-full max-w-5xl p-4 md:p-8">{content}</main>
      </LiveRegionProvider>
    </SoundProvider>
  );
}
