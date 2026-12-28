"use client";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Lang } from "@/lib/types";

const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void }>({ lang: "en", setLang: () => {} });
export const useLanguage = () => useContext(Ctx);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, set] = useState<Lang>("en");
  useEffect(() => { try { if (localStorage.getItem("porashona.lang") === "bn") set("bn"); } catch {} }, []);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  const setLang = (l: Lang) => { set(l); try { localStorage.setItem("porashona.lang", l); } catch {} };
  return <Ctx.Provider value={{ lang, setLang }}>{children}</Ctx.Provider>;
}

/** Renders the English or Bangla string for the active language. Usable from Server Components. */
export function T({ en, bn }: { en: ReactNode; bn: ReactNode }) {
  const { lang } = useLanguage();
  return <span lang={lang}>{lang === "bn" ? bn : en}</span>;
}

/** Like T, without a wrapping element, so it can hold whole blocks. */
export function L({ en, bn }: { en: ReactNode; bn: ReactNode }) {
  return <>{useLanguage().lang === "bn" ? bn : en}</>;
}
