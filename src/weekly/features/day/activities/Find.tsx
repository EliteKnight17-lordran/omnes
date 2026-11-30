import { useMemo, useState } from "react";
import type { FindActivity } from "../../../engine";
import { ReadAloud } from "../../../components/ReadAloud";
import { useLang } from "../../../i18n/lang";
import { S } from "../../../i18n/strings";
import { shuffle } from "./shuffle";

export function Find({ activity, onDone }: { activity: FindActivity; onDone: () => void }) {
  const { t } = useLang();
  const items = useMemo(() => shuffle([activity.target, ...activity.others]), [activity]);
  const [found, setFound] = useState(false);
  const [missed, setMissed] = useState(0);
  return (
    <div className="card text-center">
      <p className="text-2xl font-semibold">{t(activity.prompt)}</p>
      <div className="mt-2"><ReadAloud text={t(activity.prompt)} auto /></div>
      <div className="mt-4 grid grid-cols-3 gap-3">
        {items.map((item, k) => (
          <button
            key={k}
            type="button"
            aria-label={item}
            className={`grid aspect-square place-items-center rounded-2xl text-5xl transition ${found && item === activity.target ? "bg-sun scale-110" : "bg-sky-soft"}`}
            onClick={() => (item === activity.target ? setFound(true) : setMissed(missed + 1))}
            disabled={found}
          >
            {item}
          </button>
        ))}
      </div>
      {!found && missed > 0 && <p className="mt-3 font-semibold text-sky-deep">💡 {t(activity.hint)}</p>}
      {found && (
        <>
          <p className="mt-3 font-display text-2xl font-extrabold text-grass">{t(S.great)} 🎉</p>
          <button type="button" className="btn-sun mt-3 w-full" onClick={onDone}>{t(S.next)} ➜</button>
        </>
      )}
    </div>
  );
}
