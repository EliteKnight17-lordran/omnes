import { useState } from "react";
import { href } from "../../app/router";
import { storage } from "../../app/storage";
import { DAY_IDS, isUnlocked, loadProgress, tryUnlockSunday, type Week } from "../../engine";
import { ReadAloud } from "../../components/ReadAloud";
import { Guide, Shell } from "../../components/Shell";
import { useLang } from "../../i18n/lang";
import { S } from "../../i18n/strings";

/** The week map: six days that fill up toward Sunday, then the Sunday badge. */
export function WeekMap({ week }: { week: Week }) {
  const { t } = useLang();
  const [progress, setProgress] = useState(() => loadProgress(storage, week.id));
  const [code, setCode] = useState("");
  const [wrong, setWrong] = useState(false);
  const allDone = DAY_IDS.every((d) => progress.done.includes(d));

  const unlock = () => {
    if (tryUnlockSunday(storage, week, code)) setProgress(loadProgress(storage, week.id));
    else setWrong(true);
  };

  return (
    <Shell>
      <h1 className="font-display text-4xl font-extrabold leading-tight text-sky-deep">{t(week.topic)}</h1>
      <p className="text-slate-600">{week.passage}</p>

      <ol className="mt-5 space-y-3">
        {week.days.map((day) => {
          const done = progress.done.includes(day.id);
          const open = isUnlocked(progress, day.id);
          const inner = (
            <>
              <span aria-hidden className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl text-3xl ${done ? "bg-sun" : open ? "bg-sky-soft" : "bg-slate-200"}`}>
                {done ? day.sticker : open ? "⭐" : "🔒"}
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-bold uppercase text-sky">{t(S.days[day.id])}</span>
                <span className="block font-display text-xl font-extrabold leading-tight">{t(day.title)}</span>
                {!open && <span className="text-sm text-slate-500">{t(S.locked)}</span>}
              </span>
              {progress.talked.includes(day.id) && <span aria-label={t(S.weTalked)} className="ml-auto text-2xl">❤️</span>}
            </>
          );
          return (
            <li key={day.id}>
              {open ? (
                <a href={href.day(week.id, day.id)} className="card flex items-center gap-4 min-h-20 active:scale-[.99]">{inner}</a>
              ) : (
                <div className="card flex items-center gap-4 min-h-20 opacity-70" aria-disabled>{inner}</div>
              )}
            </li>
          );
        })}
      </ol>

      <section className="card mt-5 text-center">
        <h2 className="font-display text-2xl font-extrabold">⛪ {t(S.sunday)}</h2>
        {progress.sundayDone ? (
          <div className="mt-2">
            <div aria-hidden className="text-7xl">{week.badge.picture}</div>
            <p className="font-display text-2xl font-extrabold text-sky-deep">{t(week.badge.name)}</p>
            <p className="font-semibold">{t(S.badgeEarned)}</p>
          </div>
        ) : (
          <div className="mt-2 space-y-3">
            <p>{t(S.sundayAsk)}</p>
            <div className="flex justify-center gap-2">
              <input
                id="sunday-code"
                inputMode="numeric"
                maxLength={4}
                aria-label="Sunday code"
                className="field w-32 text-center text-3xl tracking-[.3em] font-bold"
                value={code}
                onChange={(e) => {
                  setCode(e.target.value.replace(/\D/g, ""));
                  setWrong(false);
                }}
              />
              <button type="button" className="btn-sun" onClick={unlock} disabled={code.length !== 4}>
                {t(S.unlock)}
              </button>
            </div>
            {wrong && <p className="font-semibold text-sky-deep">{t(S.wrongCode)}</p>}
          </div>
        )}
      </section>

      <section className="mt-5">
        <Guide>
          <span className="block text-sm font-bold text-sky">{t(S.verseOfWeek)} · {week.verse.ref}</span>
          <span className="block">{t(week.verse.text)}</span>
          <span className="mt-2 block"><ReadAloud text={t(week.verse.text)} /></span>
        </Guide>
      </section>
      {allDone && !progress.sundayDone && <p className="mt-4 text-center text-lg font-semibold">🎉 {t(S.dayDone)}</p>}
    </Shell>
  );
}
