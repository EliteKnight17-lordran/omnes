import { describe, it, expect } from "vitest";
import fc from "fast-check";
import { parseStory } from "./parseStory";

// Feature: bible-story-quest, Property 6: Scene text stays within the word limit
// **Validates: Requirements 2.8**

const words = (n: number) => Array.from({ length: n }, (_, i) => `w${i}`);
const countWords = (t: string) => t.trim().split(/\s+/).filter(Boolean).length;

const wordArb = fc.stringMatching(/^[A-Za-z]{1,8}$/);
const sepArb = fc.constantFrom(" ", "  ", "\n", "\t");

function textArb(min: number, max: number) {
  return fc
    .tuple(
      fc.array(wordArb, { minLength: min, maxLength: max }),
      sepArb,
    )
    .map(([ws, sep]) => ws.join(sep));
}

function storyWith(texts: string[]) {
  return {
    id: "s1",
    title: "T",
    scriptureReference: "Ref 1",
    scenes: texts.map((text, i) => ({
      type: "narration",
      id: `sc${i}`,
      text,
      illustration: "🐑",
    })),
    reflection: {
      question: "q",
      prayer: "p",
      memoryVerse: { text: "v", reference: "r" },
      familyChallenge: "f",
    },
  };
}

describe("Property 6: scene text word limit", () => {
  it("every scene of a successfully parsed story has at most 40 words", () => {
    fc.assert(
      fc.property(
        fc.array(textArb(1, 80), { minLength: 1, maxLength: 5 }),
        (texts) => {
          const result = parseStory(storyWith(texts));
          if (result.ok) {
            for (const scene of result.value.scenes) {
              expect(countWords(scene.text)).toBeLessThanOrEqual(40);
            }
          }
          // ok exactly when all scenes are within the limit
          expect(result.ok).toBe(texts.every((t) => countWords(t) <= 40));
        },
      ),
      { numRuns: 100 },
    );
  });

  it("rejects a scene with 41 words and accepts one with 40", () => {
    expect(parseStory(storyWith([words(40).join(" ")])).ok).toBe(true);
    const bad = parseStory(storyWith([words(41).join(" ")]), "x.json");
    expect(bad.ok).toBe(false);
    if (!bad.ok) expect(bad.invalidField).toBe("scenes[0].text");
  });
});
