import type { Lang, Text } from "./types";

export const t = (text: Text, lang: Lang): string => text[lang] || text.en || text.tl;

/** Every Tagalog/English pair inside a value, with a readable path. Used by the teacher's review screen. */
export type TextSlot = { path: (string | number)[]; text: Text };

const isText = (v: unknown): v is Text =>
  typeof v === "object" && v !== null && typeof (v as Text).tl === "string" && typeof (v as Text).en === "string";

export function textSlots(value: unknown, path: (string | number)[] = []): TextSlot[] {
  if (isText(value)) return [{ path, text: value }];
  if (Array.isArray(value)) return value.flatMap((v, i) => textSlots(v, [...path, i]));
  if (typeof value === "object" && value !== null)
    return Object.entries(value).flatMap(([k, v]) => textSlots(v, [...path, k]));
  return [];
}

/** Returns a copy of `root` with the value at `path` replaced. Does not mutate. */
export function setAt<T>(root: T, path: (string | number)[], value: unknown): T {
  if (path.length === 0) return value as T;
  const [head, ...rest] = path;
  if (Array.isArray(root)) {
    const copy = [...root];
    copy[head as number] = setAt(copy[head as number], rest, value);
    return copy as T;
  }
  const obj = root as Record<string, unknown>;
  return { ...obj, [head]: setAt(obj[head as string], rest, value) } as T;
}
