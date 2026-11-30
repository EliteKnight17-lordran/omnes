export interface Badge {
  storyId: string;
  completedAt: string; // ISO 8601 date string
}

export interface ProgressRecord {
  badges: Badge[];
  soundOn: boolean;
}

export const PROGRESS_STORAGE_KEY = 'bible-story-quest:progress';
export const PROGRESS_VERSION = 1;

export function emptyProgress(): ProgressRecord {
  return { badges: [], soundOn: false };
}

export function serializeProgress(record: ProgressRecord): string {
  return JSON.stringify({
    version: PROGRESS_VERSION,
    badges: record.badges.map((b) => ({ storyId: b.storyId, completedAt: b.completedAt })),
    soundOn: record.soundOn,
  });
}

function isBadge(value: unknown): value is Badge {
  if (typeof value !== 'object' || value === null) return false;
  const v = value as Record<string, unknown>;
  return typeof v.storyId === 'string' && typeof v.completedAt === 'string';
}

/** Never throws. Any missing, malformed, or unknown-version input yields empty progress. */
export function deserializeProgress(raw: string | null): ProgressRecord {
  try {
    if (typeof raw !== 'string') return emptyProgress();
    const data: unknown = JSON.parse(raw);
    if (typeof data !== 'object' || data === null || Array.isArray(data)) return emptyProgress();
    const d = data as Record<string, unknown>;
    if (d.version !== PROGRESS_VERSION) return emptyProgress();
    if (typeof d.soundOn !== 'boolean') return emptyProgress();
    if (!Array.isArray(d.badges) || !d.badges.every(isBadge)) return emptyProgress();
    return {
      badges: d.badges.map((b) => ({ storyId: b.storyId, completedAt: b.completedAt })),
      soundOn: d.soundOn,
    };
  } catch {
    return emptyProgress();
  }
}

/** Pure. Returns a new record with exactly one badge for the story; an existing badge is kept. */
export function awardBadge(
  record: ProgressRecord,
  storyId: string,
  now: Date = new Date(),
): ProgressRecord {
  const existing = record.badges.find((b) => b.storyId === storyId);
  if (existing) {
    // Keep the earliest badge and drop any duplicates for this story.
    return {
      ...record,
      badges: record.badges.filter((b) => b.storyId !== storyId || b === existing),
    };
  }
  return {
    ...record,
    badges: [...record.badges, { storyId, completedAt: now.toISOString() }],
  };
}
