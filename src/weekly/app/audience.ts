import type { Audience } from "../engine";
import { storage } from "./storage";

/** The Child or Adult choice from the first screen, remembered on this device only. */
const KEY = "omnes.audience";

export const loadAudience = (): Audience | null => {
  const v = storage.getItem(KEY);
  return v === "children" || v === "adults" ? v : null;
};
export const saveAudience = (a: Audience | null) => storage.setItem(KEY, a ?? "");
