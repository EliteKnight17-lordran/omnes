/**
 * "What lesson today?": picks one of the available stories at random, never the
 * same one twice in a row when there is a choice. Randomness only picks the
 * lesson; it never decides a reward.
 */
export function pickLesson<T extends { id: string }>(
  stories: T[],
  lastId: string | null,
  random: () => number = Math.random,
): T | undefined {
  if (stories.length === 0) return undefined;
  const pool = stories.length > 1 ? stories.filter((s) => s.id !== lastId) : stories;
  return pool[Math.min(pool.length - 1, Math.floor(random() * pool.length))];
}
