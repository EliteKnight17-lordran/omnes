import { go, href } from "../../app/router";
import { saveAudience } from "../../app/audience";
import { Shell } from "../../components/Shell";
import { useLang } from "../../i18n/lang";
import { S } from "../../i18n/strings";

/** First screen: Child goes to the games, Adult to the passage, reflection and parent guide. */
export function Start() {
  const { t } = useLang();
  const pick = (a: "children" | "adults") => {
    saveAudience(a);
    go(a === "children" ? href.stories() : href.adult());
  };
  return (
    <Shell hideSwitch>
      <h1 className="font-display text-4xl font-extrabold leading-tight text-sky-deep">{t(S.welcome)}</h1>
      <p className="mt-1 text-2xl font-semibold">{t(S.whoAreYou)}</p>
      <div className="mt-6 grid gap-4">
        <button type="button" className="btn-sun min-h-44 flex-col py-6 text-3xl" onClick={() => pick("children")}>
          <span aria-hidden className="text-7xl">🧒</span>
          {t(S.child)}
          <span className="font-body text-base font-semibold">{t(S.childHint)}</span>
        </button>
        <button type="button" className="btn-sky min-h-44 flex-col py-6 text-3xl" onClick={() => pick("adults")}>
          <span aria-hidden className="text-7xl">🧑</span>
          {t(S.adult)}
          <span className="font-body text-base font-semibold">{t(S.adultHint)}</span>
        </button>
      </div>
    </Shell>
  );
}
