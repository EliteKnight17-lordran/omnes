import { describe, it, expect } from "vitest";
import fc from "fast-check";
import { selectOption } from "./choice";
import type { ChoiceOption } from "../content/types";

const optionsArb = fc
  .uniqueArray(fc.string({ minLength: 1, maxLength: 8 }), {
    minLength: 1,
    maxLength: 6,
  })
  .chain((ids) =>
    fc.tuple(
      ...ids.map((id) =>
        fc.record({
          id: fc.constant(id),
          text: fc.string(),
          feedback: fc.string({ minLength: 1 }),
          trustsGod: fc.boolean(),
        }),
      ),
    ),
  )
  .chain((opts) =>
    fc.record({
      opts: fc.constant(opts as ChoiceOption[]),
      index: fc.nat({ max: opts.length - 1 }),
    }),
  );

describe("selectOption", () => {
  // Feature: bible-story-quest, Property 10: Choice feedback and completion match the selected option
  it("returns the selected option's feedback and trustsGod as complete", () => {
    // **Validates: Requirements 4.2, 4.4, 4.5**
    fc.assert(
      fc.property(optionsArb, ({ opts, index }) => {
        const chosen = opts[index];
        const result = selectOption(opts, chosen.id);
        expect(result.feedback).toBe(chosen.feedback);
        expect(result.complete).toBe(chosen.trustsGod);
      }),
      { numRuns: 100 },
    );
  });

  it("returns empty feedback and incomplete for an unknown id", () => {
    expect(selectOption([], "x")).toEqual({ feedback: "", complete: false });
  });
});
