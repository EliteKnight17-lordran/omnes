import { parseStory } from "./parseStory";
import type { LoadResult, Story, StoryIndexEntry } from "./types";

const STORIES_DIR = "content/stories/";

function baseUrl(): string {
  const base = import.meta.env?.BASE_URL ?? "/";
  return base.endsWith("/") ? base : `${base}/`;
}

const INDEX_PATH = `${STORIES_DIR}index.json`;

/** Only plain relative paths are allowed, so every fetch stays on the app's own origin. */
export function isSafeRelativePath(file: unknown): file is string {
  if (typeof file !== "string" || file.trim() === "") return false;
  if (/^[a-z][a-z0-9+.-]*:/i.test(file)) return false; // any scheme
  if (file.startsWith("/") || file.startsWith("\\") || file.includes("\\")) {
    return false; // absolute or protocol-relative
  }
  if (file.split("/").some((seg) => seg === ".." || seg === ".")) return false;
  return true;
}

function logFailure(fileName: string, invalidField: string, reason: string) {
  console.error(
    `[Content_Loader] ${fileName}: invalid field "${invalidField}" - ${reason}`,
  );
}

async function fetchText(path: string): Promise<string> {
  const res = await fetch(`${baseUrl()}${path}`, { credentials: "same-origin" });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.text();
}

/** Fetch the Story_Index. Any failure or malformed index yields an empty list. */
export async function loadIndex(): Promise<StoryIndexEntry[]> {
  let data: unknown;
  try {
    data = JSON.parse(await fetchText(INDEX_PATH));
  } catch (e) {
    logFailure(INDEX_PATH, "(root)", e instanceof Error ? e.message : "load failed");
    return [];
  }
  if (!Array.isArray(data)) {
    logFailure(INDEX_PATH, "(root)", "must be an array");
    return [];
  }
  const entries: StoryIndexEntry[] = [];
  data.forEach((item, i) => {
    const o = (typeof item === "object" && item !== null ? item : {}) as Record<
      string,
      unknown
    >;
    if (typeof o.id !== "string" || o.id.trim() === "") {
      logFailure(INDEX_PATH, `[${i}].id`, "must be a non-empty string");
    } else if (!isSafeRelativePath(o.file)) {
      logFailure(INDEX_PATH, `[${i}].file`, "must be a relative path");
    } else {
      entries.push({ id: o.id, file: o.file });
    }
  });
  return entries;
}

/** Fetch and validate one Story_File. Never throws; failures are logged once. */
export async function loadStory(
  entry: StoryIndexEntry,
): Promise<LoadResult<Story>> {
  const fileName = entry.file;
  if (!isSafeRelativePath(fileName)) {
    const reason = "must be a relative path";
    logFailure(String(fileName), "file", reason);
    return { ok: false, fileName: String(fileName), invalidField: "file", reason };
  }
  let text: string;
  try {
    text = await fetchText(`${STORIES_DIR}${fileName}`);
  } catch (e) {
    const reason = e instanceof Error ? e.message : "load failed";
    logFailure(fileName, "(root)", reason);
    return { ok: false, fileName, invalidField: "(root)", reason };
  }
  const result = parseStory(text, fileName);
  if (!result.ok) logFailure(result.fileName, result.invalidField, result.reason);
  return result;
}
