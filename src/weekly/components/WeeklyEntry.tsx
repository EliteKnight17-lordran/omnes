import { href } from "../app/router";
import { useLang } from "../i18n/lang";
import { S } from "../i18n/strings";
import { AudienceSwitch } from "./AudienceSwitch";

/** A strip on the children's story home: the weekly path, and a way back to Child or Adult. */
export function WeeklyEntry() {
  const { t } = useLang();
  return (
    <nav aria-label="Omnes" className="mx-auto grid w-full max-w-5xl gap-2 px-4 pt-4 sm:grid-cols-2 md:px-8">
      <a href={href.home()} className="btn-sun text-lg">
        <span aria-hidden>📅</span> {t(S.weeklyPath)}
      </a>
      <AudienceSwitch className="btn-ghost text-lg" />
    </nav>
  );
}
