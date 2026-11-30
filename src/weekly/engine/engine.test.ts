// @vitest-environment node
import { describe, expect, it } from "vitest";
import { RAW_WEEKS } from "../content";
import {
  aiPrompt, completeDay, decodeWeek, draftFromTemplate, encodeWeek, isUnlocked, loadProgress, markTalked,
  parseAiDraft, saveWeek, savedWeeks, setAt, slugify, textSlots, tryUnlockSunday, unfinishedTexts, validateWeek,
  type KeyValueStore, type Week,
} from "./index";

const memStore = (): KeyValueStore => {
  const m = new Map<string, string>();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v) };
};
const noah = () => structuredClone(RAW_WEEKS[0]) as Week;

describe("built-in weeks", () => {
  it.each(RAW_WEEKS.map((w) => [(w as Week).id, w]))("%s is valid and approved", (_id, w) => {
    const r = validateWeek(w, { requireApproval: true });
    expect(r.ok ? [] : r.errors).toEqual([]);
  });
  it("have no unfinished text", () => {
    expect(unfinishedTexts(noah())).toEqual([]);
  });
});

describe("validateWeek", () => {
  it("names the exact broken field", () => {
    const w = noah();
    (w.days[2].activities[1] as { choices: { correct: boolean }[] }).choices.forEach((c) => (c.correct = false));
    w.days[0].title.tl = "";
    const r = validateWeek(w);
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.errors).toContain("days[0].title.tl: Tagalog text is missing");
      expect(r.errors).toContain("days[2].activities[1].choices: needs exactly one correct choice");
    }
  });
  it("rejects unapproved weeks when approval is required", () => {
    const w = { ...noah(), approvedBy: "" };
    expect(validateWeek(w).ok).toBe(true);
    expect(validateWeek(w, { requireApproval: true }).ok).toBe(false);
  });
  it("rejects wrong day order and unknown activity types", () => {
    const w = noah();
    w.days[1].id = "mon";
    (w.days[0].activities[0] as { type: string }).type = "chat";
    const r = validateWeek(w);
    expect(r.ok ? [] : r.errors).toEqual(expect.arrayContaining(['days[1].id: must be "tue"', 'days[0].activities[0].type: must be "story", "find", "order" or "quiz"']));
  });
  it("checks the optional adult guide", () => {
    const w = noah();
    expect(w.adult).toBeDefined();
    w.adult!.prayer.en = "";
    expect(validateWeek(w).ok).toBe(false);
    delete w.adult;
    expect(validateWeek(w).ok).toBe(true);
  });
  it("rejects non-objects", () => {
    expect(validateWeek(null).ok).toBe(false);
  });
});

describe("progress", () => {
  it("unlocks days one after another and remembers talks", () => {
    const s = memStore();
    expect(isUnlocked(loadProgress(s, "w"), "mon")).toBe(true);
    expect(isUnlocked(loadProgress(s, "w"), "tue")).toBe(false);
    completeDay(s, "w", "mon");
    completeDay(s, "w", "mon");
    markTalked(s, "w", "mon");
    const p = loadProgress(s, "w");
    expect(p.done).toEqual(["mon"]);
    expect(p.talked).toEqual(["mon"]);
    expect(isUnlocked(p, "tue")).toBe(true);
  });
  it("survives corrupt storage", () => {
    const s = memStore();
    s.setItem("omnes.progress.w", "{not json");
    expect(loadProgress(s, "w")).toEqual({ done: [], talked: [], sundayDone: false });
  });
  it("unlocks Sunday only with the teacher's code", () => {
    const s = memStore();
    const w = noah();
    expect(tryUnlockSunday(s, w, "0000")).toBe(false);
    expect(tryUnlockSunday(s, w, ` ${w.sundayCode} `)).toBe(true);
    expect(loadProgress(s, w.id).sundayDone).toBe(true);
  });
});

describe("share links", () => {
  it("round-trips an approved week", async () => {
    const code = await encodeWeek(noah());
    expect(code).toMatch(/^[A-Za-z0-9_-]+$/);
    const r = await decodeWeek(code);
    expect(r.ok && r.week).toEqual(noah());
  });
  it("reports a broken link", async () => {
    const r = await decodeWeek("not-a-real-code");
    expect(r.ok).toBe(false);
  });
  it("refuses an unapproved week", async () => {
    const r = await decodeWeek(await encodeWeek({ ...noah(), approvedBy: "" }));
    expect(r.ok).toBe(false);
  });
});

describe("library", () => {
  it("keeps one copy per week id", () => {
    const s = memStore();
    saveWeek(s, noah());
    saveWeek(s, noah());
    expect(savedWeeks(s).map((w) => w.id)).toEqual(["noahs-ark"]);
  });
});

describe("drafts", () => {
  it("template draft is a valid week that cannot be published until filled in", () => {
    const w = draftFromTemplate("Ang Nawawalang Tupa", "Luke 15:3-7", "children", () => 0.5);
    expect(validateWeek(w).ok).toBe(true);
    expect(w.id).toBe("ang-nawawalang-tupa");
    expect(w.sundayCode).toBe("5000");
    expect(unfinishedTexts(w).length).toBeGreaterThan(0);
  });
  it("parses an AI reply wrapped in prose and forces safe fields", () => {
    const { days, topic, passage, verse, badge } = noah();
    const reply = "Here you go:\n```json\n" + JSON.stringify({ days, topic, passage, verse, badge, approvedBy: "AI" }) + "\n```";
    const r = parseAiDraft(reply, "Noah's Ark", "children", () => 0.1234);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.week.approvedBy).toBe("");
      expect(r.week.sundayCode).toBe("1234");
      expect(r.week.id).toBe("noah-s-ark");
    }
  });
  it("reports a reply without JSON", () => {
    expect(parseAiDraft("Sorry, I can't.", "x", "children").ok).toBe(false);
  });
  it("prompt names the audience and the passage", () => {
    const p = aiPrompt("Zacchaeus", "Luke 19:1-10", "children");
    expect(p.system).toContain("children");
    expect(p.user).toContain("Luke 19:1-10");
  });
  it("slugify handles accents and symbols", () => {
    expect(slugify("Pagsunod kay Hesús!")).toBe("pagsunod-kay-hesus");
  });
});

describe("text helpers", () => {
  it("finds and replaces text slots without mutating", () => {
    const w = noah();
    const slots = textSlots(w);
    expect(slots[0].path).toEqual(["topic"]);
    const next = setAt(w, ["days", 0, "title", "en"], "Changed");
    expect(next.days[0].title.en).toBe("Changed");
    expect(w.days[0].title.en).toBe("How big was the ark?");
  });
});
