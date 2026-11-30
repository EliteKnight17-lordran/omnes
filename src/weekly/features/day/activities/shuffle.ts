/** Fisher-Yates shuffle that never returns the original order when there is more than one item. */
export function shuffle<T>(items: T[]): T[] {
  if (items.length < 2) return [...items];
  let out: T[];
  do {
    out = [...items];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
  } while (out.every((v, i) => v === items[i]));
  return out;
}
