"use client";

import { createContext, useContext, useEffect, useState } from "react";

export type Lang = "en" | "bn";

interface LanguageContextValue {
  lang: Lang;
  toggleLang: () => void;
  t: (en: string, bn: string) => string;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: "bn",
  toggleLang: () => {},
  t: (_en, bn) => bn,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Lang>("bn");

  useEffect(() => {
    const saved = localStorage.getItem("pjg-lang");
    if (saved === "bn" || saved === "en") {
      setLang(saved);
    }
  }, []);

  const toggleLang = () => {
    setLang((prev) => {
      const next: Lang = prev === "en" ? "bn" : "en";
      localStorage.setItem("pjg-lang", next);
      return next;
    });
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
