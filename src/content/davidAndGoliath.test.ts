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

  it('cites scripture reference "1 Samuel 17"', () => {
    expect(load().scriptureReference).toBe("1 Samuel 17");
  });

  it("has four scenes in the required order", () => {
    const scenes = load().scenes;
    expect(scenes.map((s) => s.title)).toEqual([
      "The Shepherd",
      "The Giant",
      "Five Smooth Stones",
      "The Sling",
    ]);
    expect(scenes.map((s) => s.type)).toEqual([
      "sheep-herding",
      "choice",
      "stone-collecting",
      "sling-aiming",
    ]);
  });

  it("uses the required reflection question", () => {
    expect(load().reflection.question).toBe(
      "What big problem can you ask God to help with?",
    );
  });
});
