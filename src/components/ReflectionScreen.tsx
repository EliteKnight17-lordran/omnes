import type { Reflection } from '../content/types';
import { progressStore, type ProgressStore } from '../progress/progressStore';
import { MotionWrapper } from './MotionWrapper';
import { useFocusHeading } from './useFocusHeading';

export interface ReflectionScreenProps {
  storyId: string;
  reflection: Reflection;
  /** Called after the Badge has been saved; the app returns to the Home_Screen. */
  onFinish: () => void;
  /** Injectable for tests; defaults to the shared Progress_Store. */
  store?: Pick<ProgressStore, 'awardBadge'>;
}

/**
 * Shows the story's reflection content verbatim (Requirement 7.2). It has no
 * text inputs (7.5). "Finish" saves a Badge and returns Home (7.4, 8.1).
 */
export function ReflectionScreen({
  storyId,
  reflection,
  onFinish,
  store = progressStore,
}: ReflectionScreenProps) {
  const headingRef = useFocusHeading<HTMLHeadingElement>(storyId);
  const { question, prayer, memoryVerse, familyChallenge } = reflection;

  function handleFinish() {
    store.awardBadge(storyId);
    onFinish();
  }

  return (
    <MotionWrapper motionKey={`reflection-${storyId}`} className="mx-auto w-full max-w-2xl">
      <section aria-labelledby="reflection-heading" className="card flex flex-col gap-6 p-6 md:p-8">
        <h2 id="reflection-heading" ref={headingRef} className="text-2xl font-extrabold text-brand-700 md:text-3xl">
          Time to Reflect
        </h2>

        <div data-testid="reflection-question">
          <h3 className="text-lg font-bold">Think about it</h3>
          <p>{question}</p>
        </div>

        <div data-testid="reflection-prayer">
          <h3 className="text-lg font-bold">Let's pray</h3>
          <p>{prayer}</p>
        </div>

        <figure data-testid="reflection-verse" className="verse-scroll m-0">
          <figcaption className="text-lg font-bold">Memory verse</figcaption>
          <blockquote className="m-0 font-serif text-xl italic">
            <p className="my-2 before:content-['“'] after:content-['”']">{memoryVerse.text}</p>
          </blockquote>
          <p className="font-bold">{memoryVerse.reference}</p>
        </figure>

        <div data-testid="reflection-challenge">
          <h3 className="text-lg font-bold">Family challenge</h3>
          <p>{familyChallenge}</p>
        </div>

        <button type="button" className="btn self-center" onClick={handleFinish}>
          Finish
        </button>
      </section>
    </MotionWrapper>
  );
}

export default ReflectionScreen;
