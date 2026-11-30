import type { SceneDef } from '../content/types';
import { ChoicePrompt } from './ChoicePrompt';
import { Illustration } from './Illustration';
import { MotionWrapper } from './MotionWrapper';
import { SlingAimingGame } from './SlingAimingGame';
import { StoneCollectingGame } from './StoneCollectingGame';
import { TapRevealGame } from './TapRevealGame';
import { useFocusHeading } from './useFocusHeading';
import { VerseScroll } from './VerseScroll';
import { SheepHerdingGame } from '../games/SheepHerdingGame';

export interface SceneProps {
  scene: SceneDef;
  /** Zero-based position of the scene in the story. */
  index: number;
  /** Called once when the scene's Mini_Game or Choice_Prompt is completed. */
  onComplete: () => void;
}

/** True when the scene has a Mini_Game or Choice_Prompt the child must finish. */
export function sceneNeedsActivity(scene: SceneDef): boolean {
  return scene.type !== 'narration';
}

/** Scene heading: the optional Story_File title, else a numbered fallback. */
export function sceneHeading(scene: SceneDef, index: number): string {
  return scene.title ?? `Scene ${index + 1}`;
}

function Activity({ scene, onComplete }: Pick<SceneProps, 'scene' | 'onComplete'>) {
  switch (scene.type) {
    case 'narration':
      return null;
    case 'sheep-herding':
      return <SheepHerdingGame sheepCount={scene.sheepCount} onComplete={() => onComplete()} />;
    case 'choice':
      return <ChoicePrompt prompt={scene.prompt} options={scene.options} onComplete={onComplete} />;
    case 'stone-collecting':
      return (
        <StoneCollectingGame
          requiredStones={scene.requiredStones}
          distractionCount={scene.distractionCount}
          onComplete={() => onComplete()}
        />
      );
    case 'sling-aiming':
      return <SlingAimingGame onComplete={() => onComplete()} />;
    case 'tap-reveal':
      return (
        <TapRevealGame
          prompt={scene.prompt}
          reveals={scene.reveals}
          dark={scene.dark}
          doneMessage={scene.doneMessage}
          onComplete={() => onComplete()}
        />
      );
    default: {
      const unreachable: never = scene;
      return unreachable;
    }
  }
}

/** One Scene: heading, illustration, text, and its activity (Requirement 2.1). */
export function Scene({ scene, index, onComplete }: SceneProps) {
  const headingRef = useFocusHeading<HTMLHeadingElement>(scene.id);
  const heading = sceneHeading(scene, index);

  return (
    <MotionWrapper motionKey={scene.id} className="flex flex-col gap-4">
      <h2 ref={headingRef} className="text-2xl font-extrabold text-brand-700 md:text-3xl">
        {heading}
      </h2>
      <Illustration illustration={scene.illustration} alt={heading} />
      <p className="m-0 text-lg">{scene.text}</p>
      {scene.verse && <VerseScroll verse={scene.verse} />}
      <Activity scene={scene} onComplete={onComplete} />
    </MotionWrapper>
  );
}

export default Scene;
