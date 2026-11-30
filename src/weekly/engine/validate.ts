import { DAY_IDS, type Week } from "./types";

export type ValidationResult = { ok: true; week: Week } | { ok: false; errors: string[] };

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);
const isStr = (v: unknown): v is string => typeof v === "string" && v.trim().length > 0;

/**
 * Checks an unknown value (parsed JSON, an AI draft, a shared link) against the Week format.
 * Errors name the exact field, e.g. `days[2].activities[0].choices: needs one correct choice`,
 * so a teacher or developer can fix it without reading code.
 */
export function validateWeek(input: unknown, opts: { requireApproval?: boolean } = {}): ValidationResult {
  const errors: string[] = [];
  const err = (path: string, msg: string) => errors.push(`${path}: ${msg}`);

  const text = (v: unknown, path: string) => {
    if (!isObj(v)) return err(path, "must have Tagalog (tl) and English (en) text");
    if (!isStr(v.tl)) err(`${path}.tl`, "Tagalog text is missing");
    if (!isStr(v.en)) err(`${path}.en`, "English text is missing");
  };
  const str = (v: unknown, path: string) => {
    if (!isStr(v)) err(path, "is missing");
  };
  const list = (v: unknown, path: string, min: number): unknown[] => {
    if (!Array.isArray(v)) {
      err(path, "must be a list");
      return [];
    }
    if (v.length < min) err(path, `needs at least ${min}`);
    return v;
  };
  const pictures = (v: unknown, path: string, min: number) =>
    list(v, path, min).forEach((p, i) => {
      if (!isObj(p)) return err(`${path}[${i}]`, "must be a panel");
      str(p.picture, `${path}[${i}].picture`);
      text(p.text, `${path}[${i}].text`);
    });

  if (!isObj(input)) return { ok: false, errors: ["week: must be an object"] };
  const w = input;
  if (w.schemaVersion !== 1) err("schemaVersion", "must be 1");
  if (typeof w.id !== "string" || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(w.id)) err("id", "use lowercase letters, digits and dashes");
  if (w.audience !== "children" && w.audience !== "adults") err("audience", 'must be "children" or "adults"');
  text(w.topic, "topic");
  str(w.passage, "passage");
  if (!isObj(w.verse)) err("verse", "is missing");
  else {
    str(w.verse.ref, "verse.ref");
    text(w.verse.text, "verse.text");
  }
  if (!isObj(w.badge)) err("badge", "is missing");
  else {
    str(w.badge.picture, "badge.picture");
    text(w.badge.name, "badge.name");
  }
  if (w.adult !== undefined) {
    if (!isObj(w.adult)) err("adult", "must have background, reflection and prayer");
    else {
      text(w.adult.background, "adult.background");
      text(w.adult.reflection, "adult.reflection");
      text(w.adult.prayer, "adult.prayer");
    }
  }
  if (typeof w.sundayCode !== "string" || !/^\d{4}$/.test(w.sundayCode)) err("sundayCode", "must be 4 digits");
  if (typeof w.approvedBy !== "string") err("approvedBy", "must be text (empty while still a draft)");
  else if (opts.requireApproval && !isStr(w.approvedBy)) err("approvedBy", "a teacher must review and approve this week first");

  const days = list(w.days, "days", DAY_IDS.length);
  if (days.length > DAY_IDS.length) err("days", `has ${days.length} days; a week has ${DAY_IDS.length}`);
  days.forEach((d, i) => {
    const p = `days[${i}]`;
    if (!isObj(d)) return err(p, "must be a day");
    if (d.id !== DAY_IDS[i]) err(`${p}.id`, `must be "${DAY_IDS[i]}"`);
    text(d.title, `${p}.title`);
    text(d.mystery, `${p}.mystery`);
    text(d.life, `${p}.life`);
    text(d.dinner, `${p}.dinner`);
    str(d.sticker, `${p}.sticker`);
    list(d.activities, `${p}.activities`, 1).forEach((a, j) => {
      const ap = `${p}.activities[${j}]`;
      if (!isObj(a)) return err(ap, "must be an activity");
      switch (a.type) {
        case "story":
          return pictures(a.panels, `${ap}.panels`, 1);
        case "find":
          text(a.prompt, `${ap}.prompt`);
          text(a.hint, `${ap}.hint`);
          str(a.target, `${ap}.target`);
          list(a.others, `${ap}.others`, 2).forEach((o, k) => str(o, `${ap}.others[${k}]`));
          return;
        case "order":
          text(a.prompt, `${ap}.prompt`);
          return pictures(a.steps, `${ap}.steps`, 2);
        case "quiz": {
          text(a.question, `${ap}.question`);
          text(a.hint, `${ap}.hint`);
          text(a.explain, `${ap}.explain`);
          const choices = list(a.choices, `${ap}.choices`, 2);
          choices.forEach((c, k) => {
            if (!isObj(c)) return err(`${ap}.choices[${k}]`, "must be a choice");
            text(c.text, `${ap}.choices[${k}].text`);
            if (typeof c.correct !== "boolean") err(`${ap}.choices[${k}].correct`, "must be true or false");
          });
          if (choices.filter((c) => isObj(c) && c.correct === true).length !== 1)
            err(`${ap}.choices`, "needs exactly one correct choice");
          return;
        }
        default:
          err(`${ap}.type`, 'must be "story", "find", "order" or "quiz"');
      }
    });
  });

  return errors.length ? { ok: false, errors } : { ok: true, week: w as unknown as Week };
}
