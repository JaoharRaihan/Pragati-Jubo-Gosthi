import type { Lang } from "@/components/LanguageProvider";

const LABEL_BN: Record<string, string> = {
  All: "সব",
  Cricket: "ক্রিকেট",
  Football: "ফুটবল",
  Badminton: "ব্যাডমিন্টন",
  Volleyball: "ভলিবল",
  Hadudu: "হাডুডু",
  "Multi-Sport": "মাল্টি-স্পোর্ট",
  "All Ages": "সব বয়স",
  "Kids (6–12)": "শিশু (৬–১২)",
  "Youth (13–19)": "যুব (১৩–১৯)",
  "Adults (20–49)": "প্রাপ্তবয়স্ক (২০–৪৯)",
  "Seniors (50+)": "প্রবীণ (৫০+)",
};

export function translateFilter(label: string, lang: Lang): string {
  if (lang !== "bn") return label;
  return LABEL_BN[label] || label;
}
