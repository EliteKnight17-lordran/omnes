import { useMemo, useState } from "react";
import type { OrderActivity } from "../../../engine";
import { ReadAloud } from "../../../components/ReadAloud";
import { useLang } from "../../../i18n/lang";
import { S } from "../../../i18n/strings";
import { shuffle } from "./shuffle";

/** Tap the steps in story order. A wrong tap just wiggles; no fail state. */
export function Order({ activity, onDone }: { activity: OrderActivity; onDone: () => void }) {
  const { t } = useLang();
  const cards = useMemo(() => shuffle(activity.steps.map((s, i) => ({ ...s, i }))), [activity]);
  const [next, setNext] = useState(0);
  const [wiggle, setWiggle] = useState<number | null>(null);
  const done = next === activity.steps.length;
  return (
    <div className="card text-center">
      <p className="text-2xl font-semibold">{t(activity.prompt)}</p>
      <p className="text-slate-600">{t(S.tapInOrder)}</p>
      <div className="mt-2"><ReadAloud text={`${t(activity.prompt)} ${t(S.tapInOrder)}`} auto /></div>
      <div className="mt-4 space-y-3">
        {cards.map((c) => {
          const placed = c.i < next;
          return (
            <button
              key={c.i}
              type="button"
              disabled={placed || done}
              onClick={() => {
                if (c.i === next) setNext(next + 1);
                else {
                  setWiggle(c.i);
                  window.setTimeout(() => setWiggle(null), 400);
                }
              }}
              className={`flex w-full items-center gap-3 rounded-2xl p-3 text-left text-xl font-semibold min-h-16 transition ${placed ? "bg-sun" : "bg-sky-soft"} ${wiggle === c.i ? "translate-x-2" : ""}`}
            >
              <span aria-hidden className="text-4xl">{c.picture}</span>
              <span className="flex-1">{t(c.text)}</span>
              {placed && <span className="grid h-9 w-9 place-items-center rounded-full bg-white font-display text-xl font-extrabold">{c.i + 1}</span>}
            </button>
          );
        })}
      </div>
      {done && (
        <>
          <p className="mt-3 font-display text-2xl font-extrabold text-grass">{t(S.great)} 🎉</p>
          <button type="button" className="btn-sun mt-3 w-full" onClick={onDone}>{t(S.next)} ➜</button>
        </>
      )}
    </div>
  );
}
