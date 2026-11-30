import { useState } from "react";
import type { QuizActivity } from "../../../engine";
import { ReadAloud } from "../../../components/ReadAloud";
import { useLang } from "../../../i18n/lang";
import { S } from "../../../i18n/strings";

/** Gentle choices: a wrong tap shows a hint and greys that choice, never a red X. */
export function Quiz({ activity, onDone }: { activity: QuizActivity; onDone: () => void }) {
  const { t } = useLang();
  const [tried, setTried] = useState<number[]>([]);
  const [right, setRight] = useState(false);
  return (
    <div className="card text-center">
      <p className="text-2xl font-semibold">{t(activity.question)}</p>
      <div className="mt-2"><ReadAloud text={[t(activity.question), ...activity.choices.map((c) => t(c.text))].join(". ")} auto /></div>
      <div className="mt-4 space-y-3">
        {activity.choices.map((c, k) => (
          <button
            key={k}
            type="button"
            disabled={right || tried.includes(k)}
            onClick={() => (c.correct ? setRight(true) : setTried([...tried, k]))}
            className={`w-full rounded-2xl p-3 text-xl font-semibold min-h-16 transition ${right && c.correct ? "bg-sun" : tried.includes(k) ? "bg-slate-100 text-slate-400" : "bg-sky-soft"}`}
          >
            {t(c.text)}
          </button>
        ))}
      </div>
      {!right && tried.length > 0 && <p className="mt-3 font-semibold text-sky-deep">💡 {t(S.tryAgain)} {t(activity.hint)}</p>}
      {right && (
        <>
          <p className="mt-3 text-lg font-semibold text-grass">🎉 {t(activity.explain)}</p>
          <button type="button" className="btn-sun mt-3 w-full" onClick={onDone}>{t(S.next)} ➜</button>
        </>
      )}
    </div>
  );
}
