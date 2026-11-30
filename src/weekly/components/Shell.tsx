import type { ReactNode } from "react";
import { href } from "../app/router";
import { useLang } from "../i18n/lang";
import { S } from "../i18n/strings";
import { AudienceSwitch } from "./AudienceSwitch";

/** Top bar (home + language) and a centered phone-width column. */
export function Shell({ children, wide = false, hideSwitch = false }: { children: ReactNode; wide?: boolean; hideSwitch?: boolean }) {
  const { lang, setLang, t } = useLang();
  return (
    <div className="weekly-root pb-10">
      <header className="sticky top-0 z-10 bg-sky text-white">
        <div className={`mx-auto flex items-center justify-between gap-2 px-4 py-2 ${wide ? "max-w-3xl" : "max-w-md"}`}>
          <a href={href.home()} className="flex items-center gap-2 font-display text-xl font-extrabold min-h-12" aria-label={t(S.home)}>
            <span aria-hidden className="text-3xl">🐑</span> {t(S.appName)}
          </a>
          <div className="flex rounded-full bg-white/20 p-1" role="group" aria-label="Language">
            {(["tl", "en"] as const).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLang(l)}
                aria-pressed={lang === l}
                className={`min-h-10 min-w-12 rounded-full px-3 font-bold ${lang === l ? "bg-white text-sky-deep" : "text-white"}`}
              >
                {l === "tl" ? "TL" : "EN"}
              </button>
            ))}
          </div>
        </div>
      </header>
      <main className={`mx-auto px-4 pt-5 ${wide ? "max-w-3xl" : "max-w-md"}`}>
        {children}
        {!hideSwitch && (
          <div className="mt-8 flex justify-center">
            <AudienceSwitch />
          </div>
        )}
      </main>
    </div>
  );
}

/** The little lamb guide with a speech bubble. */
export function Guide({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-end gap-3">
      <div aria-hidden className="text-6xl leading-none">🐑</div>
      <div className="card relative flex-1 text-lg font-semibold">{children}</div>
    </div>
  );
}
