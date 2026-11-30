import { createContext, useContext, useState, type ReactNode } from "react";
import { t as pick, type Lang, type Text } from "../engine";
import { storage } from "../app/storage";

type LangCtx = { lang: Lang; setLang: (l: Lang) => void; t: (text: Text) => string };
const Ctx = createContext<LangCtx | null>(null);
const KEY = "omnes.lang";

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, set] = useState<Lang>(() => (storage.getItem(KEY) === "en" ? "en" : "tl"));
  const setLang = (l: Lang) => {
    set(l);
    storage.setItem(KEY, l);
    document.documentElement.lang = l;
  };
  return <Ctx.Provider value={{ lang, setLang, t: (text) => pick(text, lang) }}>{children}</Ctx.Provider>;
}

export function useLang(): LangCtx {
  const c = useContext(Ctx);
  if (!c) throw new Error("useLang must be used inside <LangProvider>");
  return c;
}
