import { describe, it, expect } from "vitest";
import fc from "fast-check";
import { parseStory } from "./parseStory";

// Feature: bible-story-quest, Property 7: Invalid story content produces a named, non-throwing error

function validStory(): Record<string, any> {
  return {
    id: "s1",
    title: "Title",
    scriptureReference: "1 Samuel 17",
    scenes: [
      { type: "narration", id: "a", text: "Hello there.", illustration: "🐑" },
      {
        type: "sheep-herding",
        id: "b",
        text: "Gather the sheep.",
        illustration: "🐑",
        sheepCount: 3,
      },
      {
        type: "choice",
        id: "c",
        text: "Choose.",
        illustration: "🦁",
        prompt: "What would you do?",
        options: [
          { id: "o1", text: "Trust God", feedback: "Great!", trustsGod: true },
        ],
      },
      {
        type: "stone-collecting",
        id: "d",
        text: "Collect stones.",
        illustration: "🪨",
        requiredStones: 5,
        distractionCount: 3,
      },
      { type: "sling-aiming", id: "e", text: "Aim.", illustration: "🎯" },
    ],
    reflection: {
      question: "Q?",
      prayer: "Pray",
      memoryVerse: { text: "Verse", reference: "Ref 1:1" },
      familyChallenge: "Do it",
    },
  };
}

type Mutation = { path: (string | number)[]; apply: (root: any) => void };

const requiredPaths: (string | number)[][] = [
  ["id"],
  ["title"],
  ["scriptureReference"],
  ["scenes"],
  ["reflection"],
  ["reflection", "question"],
  ["reflection", "prayer"],
  ["reflection", "memoryVerse"],
  ["reflection", "memoryVerse", "text"],
  ["reflection", "memoryVerse", "reference"],
  ["reflection", "familyChallenge"],
  ...[0, 1, 2, 3, 4].flatMap((i) =>
    ["type", "id", "text", "illustration"].map((k) => ["scenes", i, k]),
  ),
  ["scenes", 1, "sheepCount"],
  ["scenes", 2, "prompt"],
  ["scenes", 2, "options"],
  ["scenes", 2, "options", 0, "feedback"],
  ["scenes", 2, "options", 0, "trustsGod"],
  ["scenes", 3, "requiredStones"],
  ["scenes", 3, "distractionCount"],
];

function getParent(root: any, path: (string | number)[]) {
  return path.slice(0, -1).reduce((o, k) => o[k], root);
}

function fieldString(path: (string | number)[]): string {
  return path.reduce<string>(
    (acc, k) =>
      typeof k === "number" ? `${acc}[${k}]` : acc ? `${acc}.${k}` : k,
    "",
  );
}

const mutationArb: fc.Arbitrary<Mutation> = fc.oneof(
  // Missing required field
  fc.constantFrom(...requiredPaths).map((path) => ({
    path,
    apply: (root: any) => {
      delete getParent(root, path)[path[path.length - 1]];
    },
  })),
  // Unknown scene type
  fc
    .tuple(
      fc.integer({ min: 0, max: 4 }),
      fc
        .string({ minLength: 1 })
        .filter(
          (s) =>
            ![
              "narration",
              "sheep-herding",
              "choice",
              "stone-collecting",
              "sling-aiming",
            ].includes(s),
        ),
    )
    .map(([i, t]) => ({
      path: ["scenes", i, "type"],
      apply: (root: any) => {
        root.scenes[i].type = t;
      },
    })),
);

describe("parseStory invalid content (Property 7)", () => {
  it("accepts the unmutated baseline story", () => {
    expect(parseStory(validStory(), "x.json").ok).toBe(true);
  });

  /** **Validates: Requirements 2.9, 9.6** */
  it("returns a named, non-throwing error for malformed stories", () => {
    fc.assert(
      fc.property(
        mutationArb,
        fc.string({ minLength: 1 }),
        (mutation, fileName) => {
          const story = validStory();
          mutation.apply(story);
          const result = parseStory(story, fileName);
          expect(result.ok).toBe(false);
          if (!result.ok) {
            expect(result.fileName).toBe(fileName);
            expect(result.invalidField).toBe(fieldString(mutation.path));
            expect(result.reason.length).toBeGreaterThan(0);
          }
        },
      ),
      { numRuns: 100 },
    );
  });

  /** **Validates: Requirements 2.9, 9.6** */
  it("never throws for arbitrary non-story input", () => {
    fc.assert(
      fc.property(fc.anything(), fc.string(), (input, fileName) => {
        const result = parseStory(input, fileName);
        expect(result.ok).toBe(false);
        if (!result.ok) {
          expect(result.fileName).toBe(fileName);
          expect(result.invalidField.length).toBeGreaterThan(0);
        }
      }),
      { numRuns: 100 },
    );
  });
});
