import { useState } from "react";
import type { StoryActivity } from "../../../engine";
import { ReadAloud } from "../../../components/ReadAloud";
import { useLang } from "../../../i18n/lang";
import { S } from "../../../i18n/strings";

export function Story({ activity, onDone }: { activity: StoryActivity; onDone: () => void }) {
  const { t } = useLang();
  const [i, setI] = useState(0);
  const panel = activity.panels[i];
  const last = i === activity.panels.length - 1;
  return (
    <div className="card text-center">
      <div aria-hidden className="py-4 text-7xl leading-tight">{panel.picture}</div>
      <p className="text-2xl font-semibold leading-snug">{t(panel.text)}</p>
      <div className="mt-3"><ReadAloud text={t(panel.text)} auto /></div>
      <div className="mt-4 flex justify-center gap-1" aria-hidden>
        {activity.panels.map((_, k) => (
          <span key={k} className={`h-2 w-6 rounded-full ${k <= i ? "bg-sky" : "bg-slate-200"}`} />
        ))}
      </div>
      <button type="button" className="btn-sun mt-4 w-full" onClick={() => (last ? onDone() : setI(i + 1))}>
        {t(S.next)} ➜
      </button>
    </div>
  );
}
