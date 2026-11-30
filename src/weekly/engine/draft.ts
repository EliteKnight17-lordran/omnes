import { textSlots } from "./text";
import { DAY_IDS, type Audience, type Day, type Text, type Week } from "./types";
import { validateWeek, type ValidationResult } from "./validate";

/** Marks text the teacher still has to write. A week with any marker cannot be published. */
export const TODO = "✏️";

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40) || "week";

export const newSundayCode = (random: () => number = Math.random) =>
  String(Math.floor(random() * 10000)).padStart(4, "0");

/** Paths of every text that still contains the TODO marker or is empty. */
export function unfinishedTexts(week: Week): string[] {
  return textSlots(week)
    .filter(({ text }) => !text.tl.trim() || !text.en.trim() || text.tl.includes(TODO) || text.en.includes(TODO))
    .map(({ path }) => path.join("."));
}

const both = (tl: string, en: string): Text => ({ tl, en });
const todo = (tl: string, en: string): Text => ({ tl: `${TODO} ${tl}`, en: `${TODO} ${en}` });

const TEMPLATE: { title: Text; mystery: Text; life: Text; dinner: Text; sticker: string }[] = [
  { title: both("Kilalanin ang kuwento", "Meet the story"), mystery: both("Sino kaya ang bida sa kuwento ngayong linggo?", "Who do you think is in this week's story?"), life: todo("Paano ito konektado sa buhay ng bata?", "How does this connect to a child's day?"), dinner: both("Ano ang alam mo na tungkol sa kuwentong ito?", "What do you already know about this story?"), sticker: "📖" },
  { title: both("Saan ito nangyari?", "Where did it happen?"), mystery: todo("Isang tanong tungkol sa lugar o panahon", "A question about the place or time"), life: todo("Isang aral para sa araw-araw", "A lesson for everyday life"), dinner: both("Kung nandoon ka, ano ang makikita mo?", "If you were there, what would you see?"), sticker: "🗺️" },
  { title: both("Ang mahirap na sandali", "The hard moment"), mystery: todo("Ano ang naging problema?", "What was the problem?"), life: todo("Kailan tayo nahihirapan din?", "When do we find things hard too?"), dinner: both("Kailan ka nahirapan ngayong linggo?", "When was something hard for you this week?"), sticker: "⛰️" },
  { title: both("Ano ang ginawa ng Diyos?", "What did God do?"), mystery: todo("Paano tumulong ang Diyos?", "How did God help?"), life: todo("Paano tayo tinutulungan ng Diyos ngayon?", "How does God help us today?"), dinner: both("Kailan mo naramdaman na tinulungan ka ng Diyos?", "When did you feel God helping you?"), sticker: "✨" },
  { title: both("Ano ang tamang gawin?", "What is the right thing to do?"), mystery: todo("Isang tanong tungkol sa pinili ng tauhan", "A question about a choice someone made"), life: todo("Isang mabuting gawa na kayang gawin ng bata", "A good deed a child can do"), dinner: both("Anong mabuting gawa ang gagawin natin bukas?", "What good deed will we do tomorrow?"), sticker: "💛" },
  { title: both("Handa na para sa Linggo!", "Ready for Sunday!"), mystery: both("Ano ang pinakagusto mong bahagi ng kuwento?", "What is your favorite part of the story?"), life: todo("Ang pangunahing aral ng linggo", "The main lesson of the week"), dinner: both("Ano ang ikukuwento mo sa iyong guro sa Linggo?", "What will you tell your teacher on Sunday?"), sticker: "🎉" },
];

/**
 * A starter week built from the teacher's topic and passage. Every part a child would see that
 * depends on the story is marked with TODO, so the teacher fills it in before publishing.
 */
export function draftFromTemplate(topic: string, passage: string, audience: Audience = "children", random = Math.random): Week {
  const days: Day[] = DAY_IDS.map((id, i) => ({
    id,
    ...TEMPLATE[i],
    activities: [
      { type: "story", panels: [{ picture: "📜", text: todo(`Isulat ang bahagi ng ${passage} para sa araw na ito`, `Write the part of ${passage} for this day`) }] },
      {
        type: "quiz",
        question: todo("Isang madaling tanong tungkol sa kuwento", "An easy question about the story"),
        choices: [
          { text: todo("Tamang sagot", "Right answer"), correct: true },
          { text: todo("Ibang sagot", "Other answer"), correct: false },
        ],
        hint: both("Pakinggan ulit ang kuwento. Kaya mo 'yan!", "Listen to the story again. You can do it!"),
        explain: todo("Bakit ito ang tamang sagot", "Why this is the right answer"),
      },
    ],
  }));
  return {
    schemaVersion: 1,
    id: slugify(topic),
    audience,
    topic: both(topic, topic),
    passage,
    verse: { ref: passage, text: todo("Isang talata mula sa Biblia", "One verse (World English Bible)") },
    days,
    badge: { picture: "🏅", name: both(`Munting Pastol: ${topic}`, `Little Shepherd: ${topic}`) },
    sundayCode: newSundayCode(random),
    approvedBy: "",
  };
}

/** Instructions for the optional AI helper. The output is only ever a draft for the teacher to review. */
export function aiPrompt(topic: string, passage: string, audience: Audience): { system: string; user: string } {
  const who = audience === "children" ? "Filipino children aged 6 to 12 who may not read well yet" : "Filipino adults and parents";
  return {
    system: [
      `You help Catholic Sunday school teachers in the Philippines prepare a 6-day path (Monday to Saturday) for ${who}, leading up to Sunday's lesson.`,
      "Stay faithful to the Bible passage. Do not invent events, quotes, signs or Church teaching. Keep Jesus at the center.",
      "Write every text in natural, simple Tagalog (tl) and English (en). Short sentences. Warm, never scary or shaming.",
      "Use Filipino daily life for the 'life' links (school, family, barangay, jeepney, typhoons, sari-sari store).",
      "The verse text in English must be quoted from the World English Bible (public domain). For Tagalog, give a faithful simple rendering.",
      "Never ask for personal information. Never suggest chatting online. Every 'dinner' question is for the child to talk over with Nanay or Tatay.",
      "Reply with ONLY one JSON object, no prose, no code fence.",
    ].join("\n"),
    user: `Topic: ${topic}\nPassage: ${passage}\n\nReturn JSON with this exact shape:
{"topic":{"tl":"","en":""},"passage":"","verse":{"ref":"","text":{"tl":"","en":""}},
 "badge":{"picture":"<one emoji>","name":{"tl":"","en":""}},
 "adult":{"background":{..},"reflection":{..},"prayer":{..}}  (for parents: 3-4 sentences of context, one reflection question, a short prayer),
 "days":[ six objects, ids in order "mon","tue","wed","thu","fri","sat", each:
  {"id":"mon","title":{"tl":"","en":""},"mystery":{"tl":"","en":""},"sticker":"<one emoji>",
   "activities":[ 2 or 3 of these, always start with a story:
     {"type":"story","panels":[{"picture":"<1-3 emoji>","text":{"tl":"","en":""}}]  (2-4 panels, 1-2 sentences each)
     {"type":"quiz","question":{..},"choices":[{"text":{..},"correct":true},{"text":{..},"correct":false}],"hint":{..},"explain":{..}}  (exactly one correct, 2-3 choices)
     {"type":"find","prompt":{..},"target":"<emoji>","others":["<emoji>","<emoji>","<emoji>","<emoji>","<emoji>"],"hint":{..}}
     {"type":"order","prompt":{..},"steps":[{"picture":"<emoji>","text":{..}}]}  (3-4 steps in the correct order)
   ],
   "life":{"tl":"","en":""},"dinner":{"tl":"","en":""}} ]}`,
  };
}

/** Turns the AI's reply into a draft week. The teacher must still review and approve it. */
export function parseAiDraft(reply: string, topic: string, audience: Audience, random = Math.random): ValidationResult {
  const start = reply.indexOf("{");
  const end = reply.lastIndexOf("}");
  if (start < 0 || end <= start) return { ok: false, errors: ["AI reply: no week found in the answer"] };
  let raw: unknown;
  try {
    raw = JSON.parse(reply.slice(start, end + 1));
  } catch {
    return { ok: false, errors: ["AI reply: the answer was not valid JSON"] };
  }
  const draft = {
    ...(raw as object),
    schemaVersion: 1,
    id: slugify(topic),
    audience,
    sundayCode: newSundayCode(random),
    approvedBy: "",
  };
  return validateWeek(draft);
}
