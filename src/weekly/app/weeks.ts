import { BUILT_IN_WEEKS } from "../content";
import { findWeek, savedWeeks, type Week } from "../engine";
import { storage } from "./storage";

/** All weeks this device can play: the shipped ones plus any opened from a class link. */
export const allWeeks = (): Week[] => {
  const saved = savedWeeks(storage);
  return [...saved, ...BUILT_IN_WEEKS.filter((b) => !saved.some((s) => s.id === b.id))];
};
export const getWeek = (id: string): Week | undefined => findWeek(allWeeks(), id);
