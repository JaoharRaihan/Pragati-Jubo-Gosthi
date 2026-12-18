"use client";

import { useLanguage } from "./LanguageProvider";

export default function T({ en, bn }: { en: string; bn: string }) {
  const { lang } = useLanguage();
  return <>{lang === "bn" ? bn : en}</>;
}
