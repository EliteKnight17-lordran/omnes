import { useState } from "react";
import { href } from "../../app/router";
import { allWeeks } from "../../app/weeks";
import { Guide, Shell } from "../../components/Shell";
import { useLang } from "../../i18n/lang";
import { S } from "../../i18n/strings";

/** First screen: pick the version (children now, adults next), then a week. */
export function Home() {
  const { t } = useLang();
  const [showAdults, setShowAdults] = useState(false);
  const weeks = allWeeks().filter((w) => w.audience === "children");
  return (
    <Shell>
      <h1 className="font-display text-4xl font-extrabold leading-tight text-sky-deep"><span aria-hidden="true">✝ </span>{t(S.appName)}</h1>
      <p className="mt-1 text-lg">{t(S.tagline)}</p>

      <h2 className="mt-6 font-display text-2xl font-extrabold">{t(S.chooseVersion)}</h2>
      <div className="mt-2 grid grid-cols-2 gap-3">
        <button type="button" className="btn-sun flex-col py-4 min-h-28" aria-pressed={!showAdults} onClick={() => setShowAdults(false)}>
          <span aria-hidden className="text-4xl">🧒</span>
          {t(S.children)}
        </button>
        <button type="button" className="btn-ghost flex-col py-4 min-h-28" aria-pressed={showAdults} onClick={() => setShowAdults(true)}>
          <span aria-hidden className="text-4xl">🧑</span>
          {t(S.adults)}
          <span className="text-sm font-body font-semibold">{t(S.comingSoon)}</span>
        </button>
      </div>

      {showAdults ? (
        <div className="mt-6">
          <Guide>{t(S.adultsSoon)}</Guide>
        </div>
      ) : (
        <section className="mt-6 space-y-3">
          <h2 className="font-display text-2xl font-extrabold">{t(S.myWeeks)}</h2>
          {weeks.map((w) => (
            <a key={w.id} href={href.week(w.id)} className="card flex items-center gap-4 min-h-20 active:scale-[.99]">
              <span aria-hidden className="text-5xl">{w.badge.picture}</span>
              <span>
                <span className="block font-display text-2xl font-extrabold">{t(w.topic)}</span>
                <span className="text-slate-600">{w.passage}</span>
              </span>
            </a>
          ))}
          <p className="text-slate-600">{t(S.noLink)}</p>
        </section>
      )}

      <a href={href.stories()} className="btn-ghost mt-8 w-full">
        <span aria-hidden>📚</span> {t(S.stories)}
      </a>
      <a href={href.teacher()} className="btn-ghost mt-3 w-full">
        <span aria-hidden>🧑‍🏫</span> {t(S.teacher)}
      </a>
    </Shell>
  );
}
