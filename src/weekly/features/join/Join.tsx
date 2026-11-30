import { useEffect, useState } from "react";
import { go, href } from "../../app/router";
import { storage } from "../../app/storage";
import { decodeWeek, saveWeek } from "../../engine";
import { Guide, Shell } from "../../components/Shell";
import { useLang } from "../../i18n/lang";
import { S } from "../../i18n/strings";

/** Opens a class link: checks the week, keeps it on this phone, then shows the week map. */
export function Join({ code }: { code: string }) {
  const { t } = useLang();
  const [broken, setBroken] = useState(false);
  useEffect(() => {
    let alive = true;
    decodeWeek(code).then((r) => {
      if (!alive) return;
      if (!r.ok) {
        console.warn("Class link rejected", r.errors);
        return setBroken(true);
      }
      saveWeek(storage, r.week);
      go(href.week(r.week.id), true);
    });
    return () => {
      alive = false;
    };
  }, [code]);
  return (
    <Shell>
      <Guide>{t(broken ? S.brokenLink : S.opening)}</Guide>
    </Shell>
  );
}
