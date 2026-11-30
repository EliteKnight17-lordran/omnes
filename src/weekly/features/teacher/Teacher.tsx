import type { ReactNode } from "react";
import { useEffect, useMemo, useState } from "react";
import { href } from "../../app/router";
import { storage } from "../../app/storage";
import { BUILT_IN_WEEKS } from "../../content";
import {
  DAY_IDS, TODO, draftFromTemplate, encodeWeek, saveWeek, setAt, slugify, textSlots, unfinishedTexts, validateWeek,
  type TextSlot, type Week,
} from "../../engine";
import { Shell } from "../../components/Shell";
import { useLang } from "../../i18n/lang";
import { S } from "../../i18n/strings";
import { T } from "./strings";
import { draftWithAi } from "./ai";

const DRAFT_KEY = "omnes.teacher.draft";
const AI_KEY = "omnes.teacher.aiKey";

const loadDraft = (): Week | null => {
  try {
    const r = validateWeek(JSON.parse(storage.getItem(DRAFT_KEY) || "null"));
    return r.ok ? r.week : null;
  } catch {
    return null;
  }
};

/** Teacher page: topic in → draft → review every line → approve → class link + Sunday code. */
export function Teacher() {
  const { t } = useLang();
  const [topic, setTopic] = useState("");
  const [passage, setPassage] = useState("");
  const [draft, setDraft] = useState<Week | null>(loadDraft);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [apiKey, setApiKey] = useState(() => storage.getItem(AI_KEY) || "");
  const [reviewer, setReviewer] = useState("");
  const [checked, setChecked] = useState(false);
  const [link, setLink] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    storage.setItem(DRAFT_KEY, JSON.stringify(draft));
  }, [draft]);

  const match = useMemo(() => {
    const s = slugify(topic);
    return s.length > 2 ? BUILT_IN_WEEKS.find((w) => s.split("-").some((p) => p.length > 3 && w.id.includes(p))) : undefined;
  }, [topic]);

  const start = (w: Week) => {
    setDraft(w);
    setErrors([]);
    setLink("");
    setChecked(false);
    window.scrollTo(0, 0);
  };

  const ai = async () => {
    setBusy(true);
    setErrors([]);
    const r = await draftWithAi(apiKey.trim(), topic.trim(), passage.trim(), "children");
    setBusy(false);
    if (r.ok) start(r.week);
    else setErrors(r.errors);
  };

  const publish = async () => {
    if (!draft) return;
    const approved = { ...draft, approvedBy: reviewer.trim() };
    const r = validateWeek(approved, { requireApproval: true });
    if (!r.ok) return setErrors(r.errors);
    saveWeek(storage, r.week);
    const base = `${window.location.origin}${window.location.pathname}`;
    setLink(`${base}${href.join(await encodeWeek(r.week))}`);
    setCopied(false);
  };

  if (!draft) {
    const ready = topic.trim() && passage.trim();
    return (
      <Shell wide>
        <h1 className="font-display text-4xl font-extrabold text-sky-deep">{t(T.title)}</h1>
        <p className="mt-1 text-lg">{t(T.intro)}</p>
        <div className="card mt-5 space-y-4">
          <label className="block">
            <span className="font-bold">{t(T.topic)}</span>
            <input id="topic" className="field mt-1" value={topic} onChange={(e) => setTopic(e.target.value)} placeholder={t(T.topicEg)} />
          </label>
          <label className="block">
            <span className="font-bold">{t(T.passage)}</span>
            <input id="passage" className="field mt-1" value={passage} onChange={(e) => setPassage(e.target.value)} placeholder="Genesis 6-9" />
          </label>
          <p className="text-sm text-slate-600">{t(T.forChildren)}</p>
          {match && (
            <div className="rounded-2xl bg-sun/30 p-4">
              <p className="font-bold">{t(T.readyMade)}: {t(match.topic)}</p>
              <button type="button" className="btn-sun mt-2 w-full" onClick={() => start({ ...match, approvedBy: "" })}>{t(T.useReadyMade)}</button>
            </div>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            <button type="button" className="btn-sky" disabled={!ready || busy || !apiKey.trim()} onClick={ai}>
              {busy ? t(T.aiWorking) : `✨ ${t(T.draftAi)}`}
            </button>
            <button type="button" className="btn-ghost" disabled={!ready || busy} onClick={() => start(draftFromTemplate(topic.trim(), passage.trim()))}>
              📝 {t(T.draftTemplate)}
            </button>
          </div>
          <Errors errors={errors} />
        </div>
        <details className="card mt-4">
          <summary className="cursor-pointer font-bold min-h-10">⚙️ {t(T.aiSettings)}</summary>
          <p className="mt-2 text-sm text-slate-600">{t(T.aiNote)}</p>
          <input
            id="ai-key"
            type="password"
            className="field mt-2"
            value={apiKey}
            placeholder="sk-ant-…"
            onChange={(e) => {
              setApiKey(e.target.value);
              storage.setItem(AI_KEY, e.target.value);
            }}
          />
        </details>
      </Shell>
    );
  }

  const unfinished = unfinishedTexts(draft);
  const slots = textSlots(draft);
  const update = (slot: TextSlot, lang: "tl" | "en", value: string) => {
    setDraft(setAt(draft, [...slot.path, lang], value));
    setLink("");
  };
  const canPublish = unfinished.length === 0 && reviewer.trim() && checked;

  return (
    <Shell wide>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-extrabold text-sky-deep">{t(T.review)}: {t(draft.topic)}</h1>
        <button type="button" className="btn-ghost min-h-12 text-base" onClick={() => setDraft(null)}>{t(T.newWeek)}</button>
      </div>
      <p className="mt-1">{t(T.reviewIntro)}</p>
      {unfinished.length > 0 && (
        <p className="mt-3 rounded-xl bg-sun/40 p-3 font-semibold">{TODO} {unfinished.length} {t(T.toFill)}</p>
      )}

      <Section title={t(T.weekInfo)}>
        {slots.filter((s) => s.path[0] !== "days").map((s) => <SlotEditor key={s.path.join(".")} slot={s} onChange={update} />)}
      </Section>
      {DAY_IDS.map((id, i) => (
        <Section key={id} title={`${t(S.days[id])}: ${t(draft.days[i].title)}`}>
          {slots.filter((s) => s.path[0] === "days" && s.path[1] === i).map((s) => <SlotEditor key={s.path.join(".")} slot={s} onChange={update} />)}
        </Section>
      ))}

      <div className="card mt-6 space-y-3">
        <h2 className="font-display text-2xl font-extrabold">✅ {t(T.approve)}</h2>
        <label className="block">
          <span className="font-bold">{t(T.reviewer)}</span>
          <input id="reviewer" className="field mt-1" value={reviewer} onChange={(e) => setReviewer(e.target.value)} placeholder={t(T.reviewerEg)} />
        </label>
        <label className="flex items-start gap-3">
          <input id="faithful" type="checkbox" className="mt-1 h-6 w-6" checked={checked} onChange={(e) => setChecked(e.target.checked)} />
          <span>{t(T.oath)}</span>
        </label>
        <button type="button" className="btn-sun w-full" disabled={!canPublish} onClick={publish}>📣 {t(T.publish)}</button>
        <Errors errors={errors} />
      </div>

      {link && (
        <div className="card mt-6 space-y-3 border-4 border-sun">
          <h2 className="font-display text-2xl font-extrabold">🎉 {t(T.published)}</h2>
          <p>{t(T.shareHow)}</p>
          <textarea readOnly className="field h-24 font-mono text-xs" value={link} onFocus={(e) => e.target.select()} />
          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              className="btn-sky"
              onClick={() => navigator.clipboard?.writeText(link).then(() => setCopied(true), () => setCopied(false))}
            >
              📋 {copied ? t(T.copied) : t(T.copy)}
            </button>
            <a className="btn-ghost" href={href.week(draft.id)}>🧒 {t(T.openAsChild)}</a>
          </div>
          <div className="rounded-2xl bg-sky-soft p-4 text-center">
            <p className="font-bold">{t(T.sundayCode)}</p>
            <p className="font-display text-6xl font-extrabold tracking-[.2em] text-sky-deep">{draft.sundayCode}</p>
            <p className="text-sm text-slate-600">{t(T.sundayCodeHow)}</p>
          </div>
        </div>
      )}
    </Shell>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className="card mt-4" open>
      <summary className="cursor-pointer font-display text-xl font-extrabold min-h-10">{title}</summary>
      <div className="mt-3 space-y-4">{children}</div>
    </details>
  );
}

const LABELS: Record<string, string> = {
  topic: "Topic", verse: "Verse", badge: "Badge", name: "name", title: "Title", mystery: "Mystery question", life: "Daily life",
  dinner: "Dinner question", activities: "Activity", panels: "Panel", steps: "Step", choices: "Choice", question: "Question",
  prompt: "Instruction", hint: "Hint", explain: "Explanation", text: "",
};
const label = (path: (string | number)[]) =>
  path
    .slice(path[0] === "days" ? 2 : 0)
    .map((p) => (typeof p === "number" ? String(p + 1) : LABELS[p] ?? p))
    .filter(Boolean)
    .join(" ");

function SlotEditor({ slot, onChange }: { slot: TextSlot; onChange: (s: TextSlot, l: "tl" | "en", v: string) => void }) {
  const id = slot.path.join("-");
  const field = (lang: "tl" | "en") => {
    const v = slot.text[lang];
    const todo = !v.trim() || v.includes(TODO);
    return (
      <label className="block">
        <span className="text-xs font-bold uppercase text-slate-500">{lang === "tl" ? "Tagalog" : "English"}</span>
        <textarea
          id={`${id}-${lang}`}
          rows={2}
          className={`field mt-1 ${todo ? "border-sun bg-sun/10" : ""}`}
          value={v}
          onChange={(e) => onChange(slot, lang, e.target.value)}
        />
      </label>
    );
  };
  return (
    <fieldset>
      <legend className="font-bold">{label(slot.path)}</legend>
      <div className="grid gap-2 sm:grid-cols-2">{field("tl")}{field("en")}</div>
    </fieldset>
  );
}

function Errors({ errors }: { errors: string[] }) {
  if (!errors.length) return null;
  return (
    <ul className="rounded-xl bg-red-50 p-3 text-sm text-red-800" role="alert">
      {errors.slice(0, 8).map((e) => <li key={e}>{e}</li>)}
      {errors.length > 8 && <li>…+{errors.length - 8}</li>}
    </ul>
  );
}
