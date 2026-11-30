import { describe, it, expect } from "vitest";
import fc from "fast-check";
import { parseStory, serializeStory } from "./parseStory";
import type { ChoiceOption, SceneDef, Story } from "./types";

// Non-blank strings (any unicode, at least one non-whitespace char).
const nonBlank = fc
  .string({ minLength: 1, maxLength: 30 })
  .filter((s) => s.trim() !== "");

// Scene text: 1..40 whitespace-separated words.
const sceneText = fc
  .array(fc.stringMatching(/^[A-Za-z0-9.,!?']{1,10}$/), {
    minLength: 1,
    maxLength: 40,
  })
  .map((words) => words.join(" "));

const option: fc.Arbitrary<ChoiceOption> = fc.record({
  id: nonBlank,
  text: nonBlank,
  feedback: nonBlank,
  trustsGod: fc.boolean(),
});

const base = fc.record({ id: nonBlank, text: sceneText, illustration: nonBlank });
const maybeTitle = fc.option(nonBlank, { nil: undefined });

const scene: fc.Arbitrary<SceneDef> = fc
  .tuple(base, maybeTitle)
  .chain(([b, title]) => {
    const common = title === undefined ? b : { ...b, title };
    return fc.oneof<fc.Arbitrary<SceneDef>[]>(
      fc.constant({ type: "narration" as const, ...common }),
      fc
        .integer({ min: 1, max: 20 })
        .map((sheepCount) => ({
          type: "sheep-herding" as const,
          ...common,
          sheepCount,
        })),
      fc
        .tuple(nonBlank, fc.array(option, { minLength: 1, maxLength: 4 }))
        .map(([prompt, options]) => ({
          type: "choice" as const,
          ...common,
          prompt,
          options,
        })),
      fc
        .tuple(
          fc.integer({ min: 1, max: 10 }),
          fc.integer({ min: 0, max: 10 }),
        )
        .map(([requiredStones, distractionCount]) => ({
          type: "stone-collecting" as const,
          ...common,
          requiredStones,
          distractionCount,
        })),
      fc.constant({ type: "sling-aiming" as const, ...common }),
    );
  });

const story: fc.Arbitrary<Story> = fc.record({
  id: nonBlank,
  title: nonBlank,
  scriptureReference: nonBlank,
  scenes: fc.array(scene, { minLength: 1, maxLength: 6 }),
  reflection: fc.record({
    question: nonBlank,
    prayer: nonBlank,
    memoryVerse: fc.record({ text: nonBlank, reference: nonBlank }),
    familyChallenge: nonBlank,
  }),
});

describe("parseStory / serializeStory", () => {
  it("Property 21: story round-trips through serialize and parse", () => {
    // **Validates: Requirements 9.7**
    fc.assert(
      fc.property(story, (s) => {
        const result = parseStory(serializeStory(s));
        expect(result.ok).toBe(true);
        if (result.ok) expect(result.value).toEqual(s);
      }),
      { numRuns: 100 },
    );
  });
});
