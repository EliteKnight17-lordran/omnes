import { href } from "../../app/router";
import { allWeeks } from "../../app/weeks";
import { ReadAloud } from "../../components/ReadAloud";
import { Shell } from "../../components/Shell";
import { useLang } from "../../i18n/lang";
import { S } from "../../i18n/strings";
import type { Text, Week } from "../../engine";

/** The adult side: the same weekly topic as the children, with passage, background, reflection, prayer and parent guide. */
export function Adult({ weekId }: { weekId?: string }) {
  const { t } = useLang();
  const weeks = allWeeks();
  const week = weekId ? weeks.find((w) => w.id === weekId) : weeks.length === 1 ? weeks[0] : undefined;

  return (
    <Shell>
      <h1 className="font-display text-3xl font-extrabold leading-tight text-sky-deep">{t(S.adultTitle)}</h1>
      <p className="mt-1">{t(S.adultIntro)}</p>
      {week ? (
        <WeekGuide week={week} showAll={weeks.length > 1} />
      ) : (
        <section className="mt-5 space-y-3">
          <h2 className="font-display text-2xl font-extrabold">{t(S.chooseWeek)}</h2>
          {weeks.map((w) => (
            <a key={w.id} href={href.adult(w.id)} className="card flex items-center gap-4 min-h-20">
              <span aria-hidden className="text-5xl">{w.badge.picture}</span>
              <span>
                <span className="block font-display text-2xl font-extrabold">{t(w.topic)}</span>
                <span className="text-slate-600">{w.passage}</span>
              </span>
            </a>
          ))}
        </section>
      )}
      <a href={href.teacher()} className="btn-ghost mt-8 w-full">
        <span aria-hidden>🧑‍🏫</span> {t(S.teacher)}
      </a>
    </Shell>
  );
}

function Block({ title, text, icon, read = false }: { title: string; text: Text; icon: string; read?: boolean }) {
  const { t } = useLang();
  return (
    <section className="card mt-4">
      <h2 className="font-display text-xl font-extrabold text-sky-deep">
        <span aria-hidden>{icon}</span> {title}
      </h2>
      <p className="mt-2 text-lg leading-relaxed">{t(text)}</p>
      {read && <div className="mt-3"><ReadAloud text={t(text)} /></div>}
    </section>
  );
}

function WeekGuide({ week, showAll }: { week: Week; showAll: boolean }) {
  const { t } = useLang();
  return (
    <>
      <div className="mt-5">
        <p className="text-sm font-bold uppercase text-sky">{week.passage}</p>
        <h2 className="font-display text-4xl font-extrabold leading-tight">{t(week.topic)}</h2>
      </div>
      <Block title={`${t(S.verseOfWeek)} · ${week.verse.ref}`} text={week.verse.text} icon="📖" read />
      {week.adult && (
        <>
          <Block title={t(S.background)} text={week.adult.background} icon="🗺️" />
          <Block title={t(S.reflection)} text={week.adult.reflection} icon="💭" />
          <Block title={t(S.prayer)} text={week.adult.prayer} icon="🙏" read />
        </>
      )}
      <section className="card mt-4">
        <h2 className="font-display text-xl font-extrabold text-sky-deep"><span aria-hidden>👨‍👩‍👧</span> {t(S.parentGuide)}</h2>
        <p className="mt-1 text-slate-600">{t(S.parentGuideIntro)}</p>
        <ol className="mt-3 space-y-4">
          {week.days.map((d) => (
            <li key={d.id} className="border-l-4 border-sun pl-3">
              <p className="text-sm font-bold uppercase text-sky">{t(S.days[d.id])} · {t(d.title)}</p>
              <p className="mt-1">{t(d.life)}</p>
              <p className="mt-1 font-semibold">🍚 {t(S.dinnerQ)}: {t(d.dinner)}</p>
            </li>
          ))}
        </ol>
      </section>
      {showAll && <a href={href.adult()} className="btn-ghost mt-4 w-full">{t(S.allWeeks)}</a>}
    </>
  );
}
