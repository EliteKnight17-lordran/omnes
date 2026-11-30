import { describe, it, expect } from "vitest";
import fc from "fast-check";
import { parseStory } from "./parseStory";

const word = fc.stringMatching(/^[A-Za-z]{1,8}$/);
const nonBlank = fc
  .stringMatching(/^[A-Za-z][A-Za-z ]{0,20}$/)
  .filter((s) => s.trim() !== "");
const blank = fc.constantFrom("", " ", "   ", "\t", "\n");

const optionArb = (feedback: fc.Arbitrary<unknown>) =>
  fc.record({
    text: nonBlank,
    feedback,
    trustsGod: fc.boolean(),
  });

function build(options: Array<Record<string, unknown>>) {
  return {
    id: "s1",
    title: "T",
    scriptureReference: "Ref 1",
    scenes: [
      {
        type: "choice",
        id: "c1",
        text: "Short text",
        illustration: "🙂",
        prompt: "What would you do?",
        options: options.map((o, i) => ({ id: `o${i}`, ...o })),
      },
    ],
    reflection: {
      question: "Q",
      prayer: "P",
      memoryVerse: { text: "V", reference: "R" },
      familyChallenge: "F",
    },
  };
}

describe("Property 11: Every choice option has non-empty feedback", () => {
  /** **Validates: Requirements 4.3** */
  it("parsed stories only contain options with non-empty feedback", () => {
    fc.assert(
      fc.property(
        fc.array(optionArb(nonBlank), { minLength: 1, maxLength: 5 }),
        (options) => {
          const r = parseStory(build(options));
          expect(r.ok).toBe(true);
          if (r.ok) {
            const scene = r.value.scenes[0];
            if (scene.type !== "choice") throw new Error("wrong type");
            for (const opt of scene.options) {
              expect(opt.feedback.trim().length).toBeGreaterThan(0);
            }
          }
        },
      ),
      { numRuns: 100 },
    );
  });

  it("rejects any story where an option has empty, blank, or missing feedback", () => {
    fc.assert(
      fc.property(
        fc.array(optionArb(nonBlank), { minLength: 1, maxLength: 4 }),
        fc.array(optionArb(nonBlank), { minLength: 0, maxLength: 3 }),
        fc.oneof(blank, fc.constant(undefined), fc.constant(42)),
        word,
        (before, after, badFeedback, _w) => {
          const bad = { text: "x", feedback: badFeedback, trustsGod: false };
          const r = parseStory(build([...before, bad, ...after]));
          expect(r.ok).toBe(false);
          if (!r.ok) {
            expect(r.invalidField).toContain(`options[${before.length}].feedback`);
          }
        },
      ),
      { numRuns: 100 },
    );
  });
});
