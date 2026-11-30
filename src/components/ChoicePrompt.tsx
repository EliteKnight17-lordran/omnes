import { useState } from 'react';
import type { ChoiceOption } from '../content/types';
import { selectOption } from '../games/choice';
import { useAnnounce } from './LiveRegion';

export interface ChoicePromptProps {
  /** Question text from the Story_File (e.g. "What would you do?"). */
  prompt: string;
  options: ChoiceOption[];
  /** Called once when the child picks the option that trusts God. */
  onComplete: () => void;
}

const TRY_AGAIN = 'Good thinking! Would you like to try another answer?';

/**
 * Choice_Prompt (Requirements 4.1, 4.2, 4.4-4.7, 12.4). Options are native
 * buttons, so touch, mouse, and keyboard (Enter/Space) all work. Every option
 * stays selectable; there are no scores, failure text, or sounds.
 */
export function ChoicePrompt({ prompt, options, onComplete }: ChoicePromptProps) {
  const announce = useAnnounce();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState('');
  const [complete, setComplete] = useState(false);

  const handleSelect = (optionId: string) => {
    const result = selectOption(options, optionId);
    setSelectedId(optionId);
    setFeedback(result.feedback);
    if (result.complete) {
      setComplete(true);
      announce(result.feedback);
      onComplete();
    } else {
      announce(`${result.feedback} ${TRY_AGAIN}`);
    }
  };

  return (
    <section className="flex flex-col gap-4" aria-label={prompt}>
      <p className="text-xl font-bold">{prompt}</p>
      <ul className="flex flex-col gap-3 list-none p-0 m-0">
        {options.map((option) => {
          const selected = option.id === selectedId;
          return (
            <li key={option.id}>
              <button
                type="button"
                className={`${selected ? 'btn' : 'btn-secondary'} w-full text-left justify-start`}
                aria-pressed={selected}
                onClick={() => handleSelect(option.id)}
              >
                {option.text}
              </button>
            </li>
          );
        })}
      </ul>
      {feedback && (
        <div className="card p-4" data-testid="choice-feedback">
          <p className="m-0">{feedback}</p>
          {!complete && <p className="m-0 mt-2 font-bold">{TRY_AGAIN}</p>}
        </div>
      )}
    </section>
  );
}
