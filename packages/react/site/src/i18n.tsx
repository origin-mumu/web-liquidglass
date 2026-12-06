import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type Lang = "en" | "zh";

/** A line of the site's own copy: the English original, and its translation. */
export type Text = readonly [en: ReactNode, zh: ReactNode];

/** What a page writes, given the language it's being read in: `t("Props", "属性")`. */
export type Translate = (en: ReactNode, zh: ReactNode) => ReactNode;

type Reading = readonly [lang: Lang, choose: (lang: Lang) => void];

const ReadingContext = createContext<Reading>(["en", () => {}]);

function stored(): Lang | null {
  try {
    const kept = localStorage.getItem("glisse-lang");
    return kept === "en" || kept === "zh" ? kept : null;
  } catch {
    // Private browsing: there's nothing kept.
    return null;
  }
}

/** The language the site is read in: the visitor's choice, or their browser's. */
export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(() => stored() ?? (navigator.language.toLowerCase().startsWith("zh") ? "zh" : "en"));
  useEffect(() => {
    document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
    try {
      localStorage.setItem("glisse-lang", lang);
    } catch {
      // Private browsing: the choice lasts for this page.
    }
  }, [lang]);
  const reading = useMemo<Reading>(() => [lang, setLang], [lang]);
  return <ReadingContext.Provider value={reading}>{children}</ReadingContext.Provider>;
}

/** Which language the site is being read in, and how to change it. */
export const useLanguage = () => useContext(ReadingContext);

/** The copy for the language being read, from the pair it's written in. */
export function useText(): Translate {
  const [lang] = useLanguage();
  return useMemo<Translate>(() => (en, zh) => (lang === "zh" ? zh : en), [lang]);
}

/** The copy as plain text, for what can only take a string: a title, an attribute. */
export const plain = (text: Text, lang: Lang): string => String(text[lang === "zh" ? 1 : 0]);
