import type { Verse } from '../content/types';
import { Icon } from '../icons/Icon';

/** A Bible verse on a little parchment scroll, with its reference. */
export function VerseScroll({ verse }: { verse: Verse }) {
  return (
    <figure className="verse-scroll m-0" data-testid="scene-verse">
      <blockquote className="m-0 font-serif text-lg italic leading-snug before:content-['“'] after:content-['”']">
        {verse.text}
      </blockquote>
      <figcaption className="mt-1 text-right font-bold not-italic">
        <Icon name="scroll" size={18} className="mr-1 inline align-[-3px]" />
        {verse.reference}
      </figcaption>
    </figure>
  );
}

export default VerseScroll;
