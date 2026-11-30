import { MotionWrapper } from './MotionWrapper';
import { useFocusHeading } from './useFocusHeading';

export interface ErrorScreenProps {
  /** Returns the child to the Home_Screen. */
  onHome: () => void;
}

/** Friendly message shown when a story fails to load or validate (Requirement 2.9). */
export function ErrorScreen({ onHome }: ErrorScreenProps) {
  const headingRef = useFocusHeading<HTMLHeadingElement>('error');
  return (
    <MotionWrapper motionKey="error" className="mx-auto w-full max-w-2xl">
      <section aria-labelledby="error-heading" className="card flex flex-col items-center gap-4 p-6 text-center md:p-8">
        <span aria-hidden="true" className="text-6xl">🐑</span>
        <h2 id="error-heading" ref={headingRef} className="text-2xl font-extrabold text-brand-700 md:text-3xl">
          Oops! We can't find this story
        </h2>
        <p>Let's go back home and try another adventure.</p>
        <button type="button" className="btn" onClick={onHome}>
          Return to Home
        </button>
      </section>
    </MotionWrapper>
  );
}

export default ErrorScreen;
