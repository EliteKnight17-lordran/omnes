import { useState } from "react";
import { go, href } from "../../app/router";
import { storage } from "../../app/storage";
import { completeDay, isUnlocked, loadProgress, markTalked, type Activity, type Day, type Week } from "../../engine";
import { ReadAloud } from "../../components/ReadAloud";
import { Guide, Shell } from "../../components/Shell";
import { useLang } from "../../i18n/lang";
import { S } from "../../i18n/strings";
import { Find } from "./activities/Find";
import { Order } from "./activities/Order";
import { Quiz } from "./activities/Quiz";
import { Story } from "./activities/Story";

/** One day, start to finish: mystery → activities → daily life → dinner question → sticker. */
type Step = { kind: "mystery" } | { kind: "activity"; index: number } | { kind: "life" } | { kind: "dinner" } | { kind: "done" };

const steps = (day: Day): Step[] => [
  { kind: "mystery" },
  ...day.activities.map((_, index) => ({ kind: "activity" as const, index })),
  { kind: "life" },
  { kind: "dinner" },
  { kind: "done" },
];

function ActivityView({ activity, onDone }: { activity: Activity; onDone: () => void }) {
  switch (activity.type) {
    case "story":
      return <Story activity={activity} onDone={onDone} />;
    case "find":
      return <Find activity={activity} onDone={onDone} />;
    case "order":
      return <Order activity={activity} onDone={onDone} />;
    case "quiz":
      return <Quiz activity={activity} onDone={onDone} />;
  }
}

export function DayPlayer({ week, day }: { week: Week; day: Day }) {
  const { t } = useLang();
  const plan = steps(day);
  const [at, setAt] = useState(0);
  const [talked, setTalked] = useState(() => loadProgress(storage, week.id).talked.includes(day.id));
  const step = plan[at];
  const next = () => {
    const n = Math.min(at + 1, plan.length - 1);
    if (plan[n].kind === "done") completeDay(storage, week.id, day.id);
    setAt(n);
    window.scrollTo(0, 0);
  };

  if (!isUnlocked(loadProgress(storage, week.id), day.id)) {
    return (
      <Shell>
        <Guide>{t(S.locked)}</Guide>
        <a href={href.week(week.id)} className="btn-sun mt-4 w-full">{t(S.toMap)}</a>
      </Shell>
    );
  }

  return (
    <Shell>
      <div className="mb-4 flex items-center gap-3">
        <a href={href.week(week.id)} className="btn-ghost min-h-12 px-4 text-base" aria-label={t(S.back)}>←</a>
        <div className="min-w-0">
          <p className="text-sm font-bold uppercase text-sky">{t(S.days[day.id])}</p>
          <h1 className="font-display text-2xl font-extrabold leading-tight">{t(day.title)}</h1>
        </div>
      </div>
      <div className="mb-4 h-3 overflow-hidden rounded-full bg-white" aria-hidden>
        <div className="h-full bg-sun transition-all" style={{ width: `${(at / (plan.length - 1)) * 100}%` }} />
      </div>

      {step.kind === "mystery" && (
        <div className="card text-center">
          <p className="font-display text-3xl font-extrabold text-sky-deep">❓ {t(S.mystery)}</p>
          <p className="mt-3 text-2xl font-semibold leading-snug">{t(day.mystery)}</p>
          <div className="mt-3"><ReadAloud text={t(day.mystery)} auto /></div>
          <p className="mt-3 text-slate-600">{t(S.thinkFirst)}</p>
          <button type="button" className="btn-sun mt-4 w-full" onClick={next}>{t(S.start)}</button>
        </div>
      )}

      {step.kind === "activity" && <ActivityView key={step.index} activity={day.activities[step.index]} onDone={next} />}

      {step.kind === "life" && (
        <div className="card text-center">
          <p className="font-display text-2xl font-extrabold text-sky-deep">🏠 {t(S.lifeTitle)}</p>
          <p className="mt-3 text-2xl font-semibold leading-snug">{t(day.life)}</p>
          <div className="mt-3"><ReadAloud text={t(day.life)} auto /></div>
          <button type="button" className="btn-sun mt-4 w-full" onClick={next}>{t(S.next)} ➜</button>
        </div>
      )}

      {step.kind === "dinner" && (
        <div className="card text-center">
          <p className="font-display text-2xl font-extrabold text-sky-deep">🍚 {t(S.dinnerTitle)}</p>
          <p className="mt-1 text-slate-600">{t(S.dinnerAsk)}</p>
          <p className="mt-3 text-2xl font-semibold leading-snug">{t(day.dinner)}</p>
          <div className="mt-3"><ReadAloud text={`${t(S.dinnerAsk)} ${t(day.dinner)}`} auto /></div>
          <button type="button" className="btn-sun mt-4 w-full" onClick={next}>{t(S.next)} ➜</button>
        </div>
      )}

      {step.kind === "done" && (
        <div className="card text-center">
          <p className="font-display text-3xl font-extrabold text-grass">{t(S.dayDone)}</p>
          <div aria-hidden className="my-3 text-8xl">{day.sticker}</div>
          <p className="text-lg font-semibold">{t(S.sticker)}</p>
          <div className="mt-5 rounded-2xl bg-sky-soft p-4">
            <p className="text-slate-700">{t(S.parentTap)}</p>
            <button
              type="button"
              className={`mt-2 w-full ${talked ? "btn-sun" : "btn-ghost"}`}
              aria-pressed={talked}
              onClick={() => {
                markTalked(storage, week.id, day.id);
                setTalked(true);
              }}
            >
              {talked ? "❤️" : "🤍"} {t(S.weTalked)}
            </button>
          </div>
          <button type="button" className="btn-sky mt-4 w-full" onClick={() => go(href.week(week.id))}>{t(S.toMap)}</button>
        </div>
      )}
    </Shell>
  );
}
