/** The order of Grow a Garden. Pure, so it can be tested without React. */
export type GardenStep = 'plant' | 'water' | 'sun' | 'weeds' | 'harvest' | 'done';

export const GARDEN_ORDER: GardenStep[] = ['plant', 'water', 'sun', 'weeds', 'harvest', 'done'];

/** Steps the plant grows through after planting (water, sun, weeds, harvest). */
export const GARDEN_STEPS = GARDEN_ORDER.length - 2;

/** The step after `step`; "done" stays done. */
export function nextStep(step: GardenStep): GardenStep {
  const i = GARDEN_ORDER.indexOf(step);
  return GARDEN_ORDER[Math.min(i + 1, GARDEN_ORDER.length - 1)];
}
