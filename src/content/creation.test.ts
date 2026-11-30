import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { parseStory } from "./parseStory";

const fileName = "creation.json";
const raw = readFileSync(resolve(process.cwd(), "public/content/stories", fileName), "utf-8");

describe("Creation story file", () => {
  it("passes parseStory", () => {
    const result = parseStory(raw, fileName);
    if (!result.ok) throw new Error(`${result.invalidField} ${result.reason}`);
    expect(result.value.scriptureReference).toBe("Genesis 1:1-2:3");
  });

  it("starts in darkness with a tap-reveal of light", () => {
    const result = parseStory(raw, fileName);
    if (!result.ok) throw new Error(result.reason);
    const first = result.value.scenes[0];
    expect(first.type).toBe("tap-reveal");
    if (first.type !== "tap-reveal") return;
    expect(first.dark).toBe(true);
    expect(first.reveals[0].label).toBe("Light!");
  });

  it("covers the seven days in order", () => {
    const result = parseStory(raw, fileName);
    if (!result.ok) throw new Error(result.reason);
    expect(result.value.scenes.map((s) => s.id)).toEqual([
      "let-there-be-light",
      "sky-and-sea",
      "land-and-plants",
      "sun-moon-stars",
      "fish-and-birds",
      "animals-and-people",
      "day-of-rest",
    ]);
  });
});

describe("tap-reveal validation", () => {
  const scene = (extra: Record<string, unknown>) =>
    JSON.stringify({
      id: "s",
      title: "S",
      scriptureReference: "R",
      scenes: [{ type: "tap-reveal", id: "a", text: "t", illustration: "x", prompt: "Tap", ...extra }],
      reflection: { question: "q", prayer: "p", memoryVerse: { text: "t", reference: "r" }, familyChallenge: "f" },
    });

  it("rejects an empty reveals list", () => {
    const r = parseStory(scene({ reveals: [] }), "bad.json");
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.invalidField).toBe("scenes[0].reveals");
  });

  it("rejects a reveal without a label", () => {
    const r = parseStory(scene({ reveals: [{ emoji: "✨" }] }), "bad.json");
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.invalidField).toBe("scenes[0].reveals[0].label");
  });

  it("rejects a non-boolean dark", () => {
    const r = parseStory(scene({ reveals: [{ emoji: "✨", label: "L" }], dark: "yes" }), "bad.json");
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.invalidField).toBe("scenes[0].dark");
  });
});
