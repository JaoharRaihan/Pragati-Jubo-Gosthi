"use client";

import { createContext, useContext, useSyncExternalStore } from "react";

export type Lang = "en" | "bn";

interface LanguageContextValue {
  lang: Lang;
  toggleLang: () => void;
  t: (en: string, bn: string) => string;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: "en",
  toggleLang: () => {},
  t: (en, _bn) => en,
});

const LANG_EVENT = "pjg-lang-change";

function subscribeLang(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(LANG_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(LANG_EVENT, callback);
  };
}

function getLangSnapshot(): Lang {
  try {
    const saved = localStorage.getItem("pjg-lang");
    return saved === "bn" ? "bn" : "en";
  } catch {
    return "en";
  }
}

function getLangServerSnapshot(): Lang {
  return "en";
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const lang = useSyncExternalStore(
    subscribeLang,
    getLangSnapshot,
    getLangServerSnapshot
  );

  const toggleLang = () => {
    const next: Lang = lang === "en" ? "bn" : "en";
    try {
      localStorage.setItem("pjg-lang", next);
    } catch {
      // Ignore storage errors in restricted mobile webviews
    }
    window.dispatchEvent(new Event(LANG_EVENT));
  };

  const t = (en: string, bn: string) => (lang === "bn" ? bn : en);

  return (
    <LanguageContext.Provider value={{ lang, toggleLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
