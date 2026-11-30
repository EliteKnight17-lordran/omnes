export interface StoryIndexEntry {
  /** Story identifier, e.g. "david-and-goliath" */
  id: string;
  /** Path of the Story_File relative to /content/stories/ */
  file: string;
}

export interface ChoiceOption {
  id: string;
  text: string;
  feedback: string;
  trustsGod: boolean;
}

interface SceneBase {
  id: string;
  /** Optional short scene title shown as the Scene heading, e.g. "The Shepherd". */
  title?: string;
  text: string;
  illustration: string;
  /** Optional Bible verse shown on a scroll under the text (public-domain translation). */
  verse?: Verse;
}

export interface Verse {
  text: string;
  /** e.g. "1 Samuel 17:40" */
  reference: string;
}

export type SceneDef =
  | (SceneBase & { type: "narration" })
  | (SceneBase & { type: "sheep-herding"; sheepCount: number })
  | (SceneBase & { type: "choice"; prompt: string; options: ChoiceOption[] })
  | (SceneBase & {
      type: "stone-collecting";
      requiredStones: number;
      distractionCount: number;
    })
  | (SceneBase & { type: "sling-aiming" })
  | (SceneBase & {
      type: "tap-reveal";
      /** Short instruction on the tap button, e.g. "Tap to hear God speak". */
      prompt: string;
      /** Items revealed one per tap, in order. */
      reveals: RevealItem[];
      /** Start with a dark play area (for "Let there be light"). */
      dark?: boolean;
      /** Shown when everything is revealed. Defaults to "And God saw that it was good!" */
      doneMessage?: string;
    });

export interface RevealItem {
  emoji: string;
  /** Spoken and shown when the item appears, e.g. "Light!" */
  label: string;
}

export type SceneType = SceneDef["type"];

export interface Reflection {
  question: string;
  prayer: string;
  memoryVerse: { text: string; reference: string };
  familyChallenge: string;
}

export interface Story {
  id: string;
  title: string;
  scriptureReference: string;
  scenes: SceneDef[];
  reflection: Reflection;
}

export type LoadResult<T> =
  | { ok: true; value: T }
  | { ok: false; fileName: string; invalidField: string; reason: string };
