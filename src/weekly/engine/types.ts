/**
 * The week format. One Week = six days (Monday to Saturday) that prepare for one Sunday school topic.
 * Everything a child sees comes from a Week, so content can be written by hand, drafted from a
 * template, or drafted by an AI helper, and the game plays them all the same way.
 */

/** Every visible string exists in both Tagalog and English. */
export type Text = { tl: string; en: string };
export type Lang = keyof Text;

/** Who the week is written for. Omnes is "for all": an adult track can reuse the same engine. */
export type Audience = "children" | "adults";

export type StoryActivity = {
  type: "story";
  /** Picture panels, read aloud one at a time. `picture` is an emoji or short emoji group. */
  panels: { picture: string; text: Text }[];
};

export type FindActivity = {
  type: "find";
  prompt: Text;
  /** The thing to tap. */
  target: string;
  /** Other things scattered around it. */
  others: string[];
  hint: Text;
};

export type OrderActivity = {
  type: "order";
  prompt: Text;
  /** Written in the correct order; the game shuffles them. */
  steps: { picture: string; text: Text }[];
};

export type QuizActivity = {
  type: "quiz";
  question: Text;
  choices: { text: Text; correct: boolean }[];
  /** Shown after a wrong tap. Never a red X. */
  hint: Text;
  /** Shown after the right answer. */
  explain: Text;
};

export type Activity = StoryActivity | FindActivity | OrderActivity | QuizActivity;
export type ActivityType = Activity["type"];

export const DAY_IDS = ["mon", "tue", "wed", "thu", "fri", "sat"] as const;
export type DayId = (typeof DAY_IDS)[number];

export type Day = {
  id: DayId;
  title: Text;
  /** Asked in the first 10 seconds to spark curiosity. */
  mystery: Text;
  activities: Activity[];
  /** Link from the story to the child's daily life. */
  life: Text;
  /** "Tanong sa Hapunan": a question to talk over with Nanay or Tatay. */
  dinner: Text;
  /** The day's sticker, an emoji. */
  sticker: string;
};

/** The adult version of a week: same topic, deeper. */
export type AdultGuide = {
  /** Who, where, when: context for the passage. */
  background: Text;
  /** A question to sit with during the week. */
  reflection: Text;
  prayer: Text;
};

export type Week = {
  schemaVersion: 1;
  /** Lowercase letters, digits and dashes, e.g. "noahs-ark". */
  id: string;
  audience: Audience;
  topic: Text;
  /** e.g. "Genesis 6-9" */
  passage: string;
  /** Public-domain Scripture only (English: World English Bible). */
  verse: { ref: string; text: Text };
  days: Day[];
  badge: { picture: string; name: Text };
  /** Optional page for adults and parents on the same topic. */
  adult?: AdultGuide;
  /** Four digits the teacher says aloud on Sunday to unlock the badge. */
  sundayCode: string;
  /** Who reviewed the content. Empty means not yet approved: never shown to children. */
  approvedBy: string;
};
