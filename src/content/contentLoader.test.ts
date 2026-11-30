import { afterEach, describe, expect, it, vi } from "vitest";
import fc from "fast-check";
import { loadIndex, loadStory } from "./contentLoader";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const idArb = fc.stringMatching(/^[a-z][a-z0-9-]{0,15}$/);
const entryArb = fc.record({
  id: idArb,
  file: idArb.map((s) => `${s}.json`),
});
// Entries that loadIndex must skip (bad id or unsafe file).
const invalidArb = fc.oneof(
  fc.record({ id: fc.constant(""), file: fc.constant("x.json") }),
  fc.record({ id: fc.constant("bad"), file: fc.constant("https://evil.example/x.json") }),
  fc.record({ id: fc.constant("bad"), file: fc.constant("../x.json") }),
);

function stubFetch(handler: (url: string) => { ok: boolean; status?: number; body: string }) {
  const calls: string[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string) => {
      calls.push(url);
      const r = handler(url);
      return { ok: r.ok, status: r.status ?? (r.ok ? 200 : 404), text: async () => r.body };
    }),
  );
  return calls;
}

describe("Content_Loader index ordering", () => {
  /**
   * Feature: bible-story-quest, Property 1: Story cards reflect the Story_Index
   * **Validates: Requirements 1.2, 9.3**
   */
  it("loadIndex preserves the length and order of the Story_Index, and stories are attempted in that order", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    await fc.assert(
      fc.asyncProperty(
        fc.array(entryArb, { maxLength: 8 }),
        fc.array(invalidArb, { maxLength: 3 }),
        async (valid, invalid) => {
          // Interleave invalid entries; they must be dropped without reordering valid ones.
          const raw: unknown[] = [];
          valid.forEach((v, i) => {
            if (invalid[i]) raw.push(invalid[i]);
            raw.push(v);
          });
          const calls = stubFetch((url) =>
            url.endsWith("index.json")
              ? { ok: true, body: JSON.stringify(raw) }
              : { ok: false, body: "" },
          );

          const index = await loadIndex();
          expect(index).toEqual(valid);

          calls.length = 0;
          for (const entry of index) await loadStory(entry);
          expect(calls.map((c) => c.split("/").pop())).toEqual(valid.map((v) => v.file));
        },
      ),
      { numRuns: 100 },
    );
  });

  it("returns an empty list for a malformed or missing index", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    stubFetch(() => ({ ok: true, body: "{not json" }));
    expect(await loadIndex()).toEqual([]);
    stubFetch(() => ({ ok: false, body: "" }));
    expect(await loadIndex()).toEqual([]);
  });
});
