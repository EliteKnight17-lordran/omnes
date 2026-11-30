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
import { BibleCover } from './kids/BibleCover';
import { KidsHome, type HubSection } from './kids/KidsHome';
import { LessonToday } from './kids/LessonToday';
import { Together } from './kids/together/Together';
import { Games } from './kids/Games';
import { Journey } from './kids/Journey';
import { Reels } from './kids/reels/Reels';
import { SingTogether } from './kids/sing/SingTogether';
import { feedPet } from './kids/pet/pet';
import { Sparkles } from './kids/Sparkles';
import { go, href } from './weekly/app/router';
import { saveAudience } from './weekly/app/audience';

export type View =
  | { name: 'cover' }
  | { name: 'hub' }
  | { name: 'home' }
  | { name: 'lesson' }
  | { name: 'together' }
  | { name: 'games' }
  | { name: 'journey' }
  | { name: 'reels' }
  | { name: 'sing' }
  | { name: 'player'; storyId: string }
  | { name: 'reflection'; storyId: string };

/** The Bible opens once per visit; after that, kids land straight on the open book. */
const OPENED = 'omnes.bibleOpened';
const wasOpened = () => {
  try {
    return sessionStorage.getItem(OPENED) === '1';
  } catch {
    return false;
  }
};

export default function App() {
  // Kept in browser history so the phone's Back button returns to the previous screen.
  const [view, setView] = useHistoryState<View>('view', wasOpened() ? { name: 'hub' } : { name: 'cover' }, 'reset');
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

  const goHub = () => setView({ name: 'hub' });
  const story =
    view.name === 'player' || view.name === 'reflection' ? stories.find((s) => s.id === view.storyId) : undefined;
  const openSection = (s: HubSection) => {
    if (s === 'sunday') go(href.home());
    else setView({ name: s === 'explore' ? 'home' : s });
  };

  let content;
  if (view.name === 'cover') {
    content = (
      <BibleCover
        onOpen={() => {
          try {
            sessionStorage.setItem(OPENED, '1');
          } catch {
            /* fine */
          }
          setView({ name: 'hub' });
        }}
      />
    );
  } else if (view.name === 'hub') {
    content = (
      <KidsHome
        progress={progressStore.load()}
        onOpen={openSection}
        onSwitch={() => {
          saveAudience(null);
          go(href.start());
        }}
      />
    );
  } else if (view.name === 'lesson') {
    content = loading ? (
      <p role="status">Loading stories…</p>
    ) : (
      <LessonToday stories={stories} onBack={goHub} onStart={(storyId) => setView({ name: 'player', storyId })} />
    );
  } else if (view.name === 'together') {
    content = <Together onBack={goHub} />;
  } else if (view.name === 'games') {
    content = <Games stories={stories} onBack={goHub} />;
  } else if (view.name === 'sing') {
    content = <SingTogether onBack={goHub} />;
  } else if (view.name === 'reels') {
    content = <Reels onBack={goHub} />;
  } else if (view.name === 'journey') {
    content = <Journey stories={stories} progress={progressStore.load()} onBack={goHub} />;
  } else if (view.name === 'home') {
    content = (
      <HomeScreen
        index={index}
        stories={stories}
        progress={progressStore.load()}
        loading={loading}
        onOpenStory={(storyId) => setView({ name: 'player', storyId })}
        onBack={goHub}
      />
    );
  } else if (!story) {
    // Story failed to load or validate (Requirement 2.9).
    content = loading ? <p role="status">Loading stories…</p> : <ErrorScreen onHome={goHub} />;
  } else if (view.name === 'player') {
    content = (
      <StoryPlayer
        key={story.id}
        story={story}
        onHome={goHub}
        onLeave={() => window.history.back()}
        onFinishScenes={() => setView({ name: 'reflection', storyId: story.id })}
      />
    );
  } else {
    content = (
      <ReflectionScreen
        storyId={story.id}
        reflection={story.reflection}
        onFinish={() => {
          feedPet();
          setView({ name: 'journey' });
        }}
      />
    );
  }

  return (
    <SoundProvider>
      <LiveRegionProvider>
        <Sparkles count={8} />
        <main className="relative mx-auto min-h-screen w-full max-w-2xl p-4 md:p-8">{content}</main>
      </LiveRegionProvider>
    </SoundProvider>
  );
}
