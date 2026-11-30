import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { parseStory } from "./parseStory";
import type { Story } from "./types";

const fileName = "david-and-goliath.json";
const raw = readFileSync(
  resolve(process.cwd(), "public/content/stories", fileName),
  "utf-8",
);

function load(): Story {
  const result = parseStory(raw, fileName);
  if (!result.ok) {
    throw new Error(`${result.fileName}: ${result.invalidField} ${result.reason}`);
  }
  return result.value;
}

describe("David and Goliath story file", () => {
  it("passes parseStory", () => {
    expect(parseStory(raw, fileName).ok).toBe(true);
  });

  it('cites scripture reference "1 Samuel 16-17"', () => {
    expect(load().scriptureReference).toBe("1 Samuel 16-17");
  });

  it("has seven scenes in story order", () => {
    const scenes = load().scenes;
    expect(scenes.map((s) => s.title)).toEqual([
      "God Looks at the Heart",
      "The Shepherd",
      "The Giant",
      "King Saul's Armor",
      "Five Smooth Stones",
      "The Sling",
      "God's People Cheer",
    ]);
    expect(scenes.map((s) => s.type)).toEqual([
      "tap-reveal",
      "sheep-herding",
      "choice",
      "choice",
      "stone-collecting",
      "sling-aiming",
      "narration",
    ]);
  });

  it("gives every scene a Bible verse with a reference", () => {
    for (const scene of load().scenes) {
      expect(scene.verse?.text, scene.id).toBeTruthy();
      expect(scene.verse?.reference, scene.id).toMatch(/^(1 Samuel|Psalm) \d+:\d+$/);
    }
  });

  it("each choice has exactly one answer that trusts God", () => {
    for (const scene of load().scenes) {
      if (scene.type === "choice") {
        expect(scene.options.filter((o) => o.trustsGod), scene.id).toHaveLength(1);
      }
    }
  });

  it("uses the required reflection question", () => {
    expect(load().reflection.question).toBe(
      "What big problem can you ask God to help with?",
    );
  });
});
