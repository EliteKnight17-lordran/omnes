import type { ChoiceOption } from "../content/types";

export interface ChoiceResult {
  feedback: string;
  complete: boolean;
}

/**
 * Pure choice selection: returns the chosen option's feedback and marks the
 * scene complete only when that option trusts God. An unknown id yields empty
 * feedback and no completion.
 */
export function selectOption(
  options: ChoiceOption[],
  optionId: string,
): ChoiceResult {
  const option = options.find((o) => o.id === optionId);
  if (!option) return { feedback: "", complete: false };
  return { feedback: option.feedback, complete: option.trustsGod === true };
}
