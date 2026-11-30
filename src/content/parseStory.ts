import type {
  ChoiceOption,
  RevealItem,
  LoadResult,
  Reflection,
  SceneDef,
  Story,
} from "./types";

export const MAX_SCENE_WORDS = 40;

class Invalid extends Error {
  constructor(
    public field: string,
    public reason: string,
  ) {
    super(reason);
  }
}

type Obj = Record<string, unknown>;

function isObj(v: unknown): v is Obj {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function obj(v: unknown, field: string): Obj {
  if (!isObj(v)) throw new Invalid(field, "must be an object");
  return v;
}

function str(o: Obj, key: string, path: string): string {
  const v = o[key];
  const field = path ? `${path}.${key}` : key;
  if (typeof v !== "string") throw new Invalid(field, "must be a string");
  if (v.trim() === "") throw new Invalid(field, "must not be empty");
  return v;
}

function bool(o: Obj, key: string, path: string): boolean {
  const v = o[key];
  if (typeof v !== "boolean") {
    throw new Invalid(`${path}.${key}`, "must be a boolean");
  }
  return v;
}

function int(o: Obj, key: string, path: string, min: number): number {
  const v = o[key];
  const field = `${path}.${key}`;
  if (typeof v !== "number" || !Number.isInteger(v)) {
    throw new Invalid(field, "must be an integer");
  }
  if (v < min) throw new Invalid(field, `must be at least ${min}`);
  return v;
}

function wordCount(text: string): number {
  const t = text.trim();
  return t === "" ? 0 : t.split(/\s+/).length;
}

function parseOption(raw: unknown, path: string): ChoiceOption {
  const o = obj(raw, path);
  return {
    id: str(o, "id", path),
    text: str(o, "text", path),
    feedback: str(o, "feedback", path),
    trustsGod: bool(o, "trustsGod", path),
  };
}

function parseReveal(raw: unknown, path: string): RevealItem {
  const o = obj(raw, path);
  return { emoji: str(o, "emoji", path), label: str(o, "label", path) };
}

function parseScene(raw: unknown, i: number): SceneDef {
  const path = `scenes[${i}]`;
  const o = obj(raw, path);
  const type = o.type;
  if (typeof type !== "string") {
    throw new Invalid(`${path}.type`, "must be a string");
  }
  const id = str(o, "id", path);
  const text = str(o, "text", path);
  const illustration = str(o, "illustration", path);
  if (wordCount(text) > MAX_SCENE_WORDS) {
    throw new Invalid(
      `${path}.text`,
      `must have no more than ${MAX_SCENE_WORDS} words`,
    );
  }
  const title = o.title === undefined ? undefined : str(o, "title", path);
  const verse =
    o.verse === undefined
      ? undefined
      : (() => {
          const v = obj(o.verse, `${path}.verse`);
          return { text: str(v, "text", `${path}.verse`), reference: str(v, "reference", `${path}.verse`) };
        })();
  const base = {
    id,
    text,
    illustration,
    ...(title !== undefined ? { title } : {}),
    ...(verse !== undefined ? { verse } : {}),
  };

  switch (type) {
    case "narration":
      return { type, ...base };
    case "sheep-herding":
      return { type, ...base, sheepCount: int(o, "sheepCount", path, 1) };
    case "choice": {
      const prompt = str(o, "prompt", path);
      const rawOptions = o.options;
      if (!Array.isArray(rawOptions) || rawOptions.length === 0) {
        throw new Invalid(`${path}.options`, "must be a non-empty array");
      }
      const options = rawOptions.map((opt, j) =>
        parseOption(opt, `${path}.options[${j}]`),
      );
      return { type, ...base, prompt, options };
    }
    case "stone-collecting": {
      const requiredStones = int(o, "requiredStones", path, 1);
      const distractionCount = int(o, "distractionCount", path, 0);
      return { type, ...base, requiredStones, distractionCount };
    }
    case "sling-aiming":
      return { type, ...base };
    case "tap-reveal": {
      const prompt = str(o, "prompt", path);
      const rawReveals = o.reveals;
      if (!Array.isArray(rawReveals) || rawReveals.length === 0) {
        throw new Invalid(`${path}.reveals`, "must be a non-empty array");
      }
      const reveals = rawReveals.map((r, j) => parseReveal(r, `${path}.reveals[${j}]`));
      if (o.dark !== undefined && typeof o.dark !== "boolean") {
        throw new Invalid(`${path}.dark`, "must be a boolean");
      }
      const doneMessage = o.doneMessage === undefined ? undefined : str(o, "doneMessage", path);
      return {
        type,
        ...base,
        prompt,
        reveals,
        ...(o.dark === true ? { dark: true } : {}),
        ...(doneMessage !== undefined ? { doneMessage } : {}),
      };
    }
    default:
      throw new Invalid(`${path}.type`, `unknown scene type "${type}"`);
  }
}

function parseReflection(raw: unknown): Reflection {
  const o = obj(raw, "reflection");
  const verse = obj(o.memoryVerse, "reflection.memoryVerse");
  return {
    question: str(o, "question", "reflection"),
    prayer: str(o, "prayer", "reflection"),
    memoryVerse: {
      text: str(verse, "text", "reflection.memoryVerse"),
      reference: str(verse, "reference", "reflection.memoryVerse"),
    },
    familyChallenge: str(o, "familyChallenge", "reflection"),
  };
}

/**
 * Validate and normalize a story. Accepts a parsed value or a JSON string.
 * Never throws; returns an error result naming the file and invalid field.
 */
export function parseStory(
  raw: unknown,
  fileName = "unknown",
): LoadResult<Story> {
  try {
    let data = raw;
    if (typeof raw === "string") {
      try {
        data = JSON.parse(raw);
      } catch {
        throw new Invalid("(root)", "not valid JSON");
      }
    }
    const o = obj(data, "(root)");
    const id = str(o, "id", "");
    const title = str(o, "title", "");
    const scriptureReference = str(o, "scriptureReference", "");
    if (!Array.isArray(o.scenes) || o.scenes.length === 0) {
      throw new Invalid("scenes", "must be a non-empty array");
    }
    const scenes = o.scenes.map((s, i) => parseScene(s, i));
    const reflection = parseReflection(o.reflection);
    return {
      ok: true,
      value: { id, title, scriptureReference, scenes, reflection },
    };
  } catch (e) {
    if (e instanceof Invalid) {
      return { ok: false, fileName, invalidField: e.field, reason: e.reason };
    }
    return {
      ok: false,
      fileName,
      invalidField: "(root)",
      reason: "unexpected error while validating",
    };
  }
}

export function serializeStory(story: Story): string {
  return JSON.stringify(story, null, 2);
}
