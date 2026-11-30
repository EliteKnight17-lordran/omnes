import { Icon } from '../icons/Icon';
export interface StoryCardProps {
  title: string;
  scriptureReference: string;
  /** True when the story is unlocked and can be opened. */
  unlocked: boolean;
  /** True when the child has earned the Badge for this story. */
  hasBadge: boolean;
  /** Title of the story that must be completed first (shown while locked). */
  prerequisiteTitle?: string;
  onOpen: () => void;
}

/**
 * One story on the Home_Screen. Unlocked cards open the story (Requirement 1.4).
 * Locked cards show a lock icon plus text naming the prerequisite and ignore
 * activation (1.5). The Badge is shown with an icon and text, never by color
 * alone (1.8, 12.6).
 */
export function StoryCard({
  title,
  scriptureReference,
  unlocked,
  hasBadge,
  prerequisiteTitle,
  onOpen,
}: StoryCardProps) {
  const lockText = prerequisiteTitle
    ? `Locked. Finish "${prerequisiteTitle}" first.`
    : 'Locked. Finish the story before this one first.';

  return (
    <button
      type="button"
      data-testid="story-card"
      className={`card flex w-full flex-col items-start gap-1 border-l-8 p-4 text-left ${
        unlocked ? 'border-l-brand-700 hover:border-brand-700' : 'border-l-stone-500 !bg-stone-100 text-stone-800'
      }`}
      aria-disabled={unlocked ? undefined : true}
      onClick={() => {
        if (unlocked) onOpen();
      }}
    >
      <span className="text-xl font-extrabold">{title}</span>
      <span>
        <Icon name="scroll" size={18} className="mr-1 inline align-[-3px]" />
        {scriptureReference}
      </span>
      {hasBadge && (
        <span data-testid="story-badge" className="font-bold text-brand-700">
          <Icon name="medal" size={18} className="mr-1 inline align-[-3px]" />
          Badge earned
        </span>
      )}
      {!unlocked && (
        <span data-testid="story-lock" className="font-bold">
          <Icon name="lock" size={18} className="mr-1 inline align-[-3px]" />
          {lockText}
        </span>
      )}
    </button>
  );
}

export default StoryCard;
