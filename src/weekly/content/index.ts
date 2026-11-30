import noahsArk from "./weeks/noahs-ark.json";
import { validateWeek, type Week } from "../engine";

/**
 * Ready-made, reviewed weeks shipped with the app. Add a JSON file in ./weeks and list it here;
 * `npm run test` validates every file.
 */
export const RAW_WEEKS: unknown[] = [noahsArk];

export const BUILT_IN_WEEKS: Week[] = RAW_WEEKS.flatMap((w) => {
  const r = validateWeek(w, { requireApproval: true });
  if (!r.ok) console.error("Invalid built-in week", r.errors);
  return r.ok ? [r.week] : [];
});
