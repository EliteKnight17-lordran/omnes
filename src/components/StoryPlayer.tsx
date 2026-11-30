import { useCallback, useState } from 'react';
import { useHistoryState } from '../navigation/useHistoryState';
import type { Story } from '../content/types';
import { Scene, sceneNeedsActivity } from './Scene';
import { SoundToggle } from './Sound';

export interface StoryPlayerProps {
  story: Story;
  /** Returns the child to the Home_Screen from any Scene (Requirement 2.6). */
  onHome: () => void;
  /** Back on the first scene. Defaults to onHome. */
  onLeave?: () => void;
  /** Called when "Next" is activated on the last Scene; show the Reflection_Screen. */
  onFinishScenes: () => void;
}

/** Index after pressing "Next", or null when the last Scene was current. */
export function nextSceneIndex(current: number, total: number): number | null {
  return current + 1 < total ? current + 1 : null;
}

/** Index after pressing "Back", or null on the first Scene (Back then goes Home). */
export function previousSceneIndex(current: number): number | null {
  return current > 0 ? current - 1 : null;
}

/**
 * Shows one Scene at a time (Requirements 2.1-2.7). Scene state lives in React
 * state, so resizing or rotating the device does not reset it (10.3).
 */
export function StoryPlayer({ story, onHome, onLeave = onHome, onFinishScenes }: StoryPlayerProps) {
  // Kept in browser history so the phone's Back button steps back one Scene.
  const [storedIndex, setIndex] = useHistoryState<number>('scene', 0, 'merge');
  // Guard against a stale index from history (for example, a story with fewer scenes).
  const index = Math.min(Math.max(storedIndex, 0), story.scenes.length - 1);
  const [completed, setCompleted] = useState<ReadonlySet<string>>(() => new Set());

  const total = story.scenes.length;
  const scene = story.scenes[index];
  const sceneComplete = !sceneNeedsActivity(scene) || completed.has(scene.id);

  const sceneId = scene.id;
  const handleComplete = useCallback(() => {
    setCompleted((prev) => (prev.has(sceneId) ? prev : new Set(prev).add(sceneId)));
  }, [sceneId]);

  // Back works like the phone's Back button: it returns to the history entry
  // for the previous Scene. On the first Scene it goes Home.
  function handleBack() {
    if (previousSceneIndex(index) === null) onLeave();
    else window.history.back();
  }

  function handleNext() {
    if (!sceneComplete) return;
    const next = nextSceneIndex(index, total);
    if (next === null) onFinishScenes();
    else setIndex(next);
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-4">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <button type="button" className="btn-secondary" onClick={onHome}>
          Home
        </button>
        <div className="flex flex-col items-center">
          <p className="m-0 font-semibold text-brand-700" aria-hidden="true">
            {story.title}
          </p>
          <p className="m-0 font-bold" data-testid="scene-progress">
            Scene {index + 1} of {total}
          </p>
        </div>
        <SoundToggle />
      </header>

      <section className="card flex flex-col gap-4 p-4 md:p-6" aria-label={`${story.title}, scene ${index + 1} of ${total}`}>
        <Scene key={scene.id} scene={scene} index={index} onComplete={handleComplete} />
      </section>

      <nav aria-label="Scene navigation" className="flex items-center justify-between gap-3">
        <button
          type="button"
          className="btn-secondary"
          onClick={handleBack}
        >
          Back
        </button>
        <button
          type="button"
          className="btn"
          disabled={!sceneComplete}
          aria-disabled={!sceneComplete}
          onClick={handleNext}
        >
          Next
        </button>
      </nav>
    </div>
  );
}

export default StoryPlayer;
