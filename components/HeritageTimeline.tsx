"use client";

import { useState } from "react";
import { Award, Flag, Lightbulb, Sparkles, Trophy } from "lucide-react";
import { useLanguage } from "./LanguageProvider";

interface Milestone {
  year: string;
  yearBn: string;
  title: string;
  titleBn: string;
  summary: string;
  summaryBn: string;
  badge: string;
  badgeBn: string;
  icon: "flag" | "trophy" | "lightbulb" | "award" | "sparkles";
}

const MILESTONES: Milestone[] = [
  {
    year: "1993",
    yearBn: "১৯৯৩",
    title: "Club Founded in the Society",
    titleBn: "ক্লাবের প্রতিষ্ঠা",
    summary:
      "Neighborhood youth and elders came together to form Pragati Jubo Gosthi with one shared cricket & football ground.",
    summaryBn:
      "এলাকার যুবক ও মুরুব্বিদের উদ্যোগে একটি অভিন্ন ক্রিকেট ও ফুটবল মাঠ নিয়ে প্রগতি যুব গোষ্ঠীর যাত্রা শুরু হয়।",
    badge: "Founding Year",
    badgeBn: "প্রতিষ্ঠা সাল",
    icon: "flag",
  },
  {
    year: "2004",
    yearBn: "২০০৪",
    title: "First Inter-Society Cup",
    titleBn: "প্রথম আন্তঃসমাজ কাপ",
    summary:
      "Hosted our inaugural 8-team society cricket & football knockout, drawing packed sidelines every weekend.",
    summaryBn:
      "৮ দলের প্রথম সমাজভিত্তিক ক্রিকেট ও ফুটবল নকআউট টুর্নামেন্ট আয়োজন করা হয়।",
    badge: "Tournament Era",
    badgeBn: "টুর্নামেন্ট যুগ",
    icon: "trophy",
  },
  {
    year: "2014",
    yearBn: "২০১৪",
    title: "Floodlight & Court B Upgrade",
    titleBn: "ফ্লাডলাইট ও কোর্ট বি",
    summary:
      "Installed evening LED towers on the main turf and opened Covered Court B for Badminton and Volleyball.",
    summaryBn:
      "সন্ধ্যার খেলার জন্য এলইডি ফ্লাডলাইট এবং ব্যাডমিন্টন-ভলিবলের জন্য কোর্ট বি চালু করা হয়।",
    badge: "Night Play",
    badgeBn: "রাতের খেলা",
    icon: "lightbulb",
  },
  {
    year: "2021",
    yearBn: "২০২১",
    title: "All-Ages Youth & Kids Academy",
    titleBn: "শিশু ও যুব একাডেমি",
    summary:
      "Launched structured weekend coaching tracks for Kids (6–12) and Youth (13–19) alongside our Seniors morning club.",
    summaryBn:
      "শিশু (৬–১২) ও যুব (১৩–১৯) খেলোয়াড়দের জন্য সাপ্তাহিক কোচিং এবং প্রবীণদের প্রাতঃভ্রমণ ক্লাব শুরু হয়।",
    badge: "Every Generation",
    badgeBn: "সব প্রজন্ম",
    icon: "award",
  },
  {
    year: "2025–26",
    yearBn: "২০২৫–২৬",
    title: "District Champions & Digital Hub",
    titleBn: "চ্যাম্পিয়ন ও ডিজিটাল হাব",
    summary:
      "Lifted the District Cricket Championship trophy and launched our live club hub for squads, deadlines, and memories.",
    summaryBn:
      "টুর্নামেন্ট চ্যাম্পিয়ন ট্রফি অর্জন এবং খেলোয়াড়, সময়সীমা ও স্মৃতির জন্য ক্লাবের অফিসিয়াল ওয়েবসাইট চালু।",
    badge: "33+ Years Strong",
    badgeBn: "৩৩+ বছরের ঐতিহ্য",
    icon: "sparkles",
  },
];

function MilestoneIcon({ kind }: { kind: Milestone["icon"] }) {
  if (kind === "flag") return <Flag className="w-4 h-4" />;
  if (kind === "trophy") return <Trophy className="w-4 h-4" />;
  if (kind === "lightbulb") return <Lightbulb className="w-4 h-4" />;
  if (kind === "award") return <Award className="w-4 h-4" />;
  return <Sparkles className="w-4 h-4" />;
}

export default function HeritageTimeline() {
  const { t } = useLanguage();
  const [selectedYear, setSelectedYear] = useState<string>("1993");

  return (
    <section className="rounded-3xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] p-5 sm:p-7 flex flex-col gap-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[#387200] dark:text-[#91DA59]">
            {t("1993 → 2026 Club Journey", "১৯৯৩ → ২০২৬ ক্লাবের পথচলা")}
          </span>
          <h2 className="font-[family-name:var(--font-barlow-condensed)] font-bold uppercase tracking-wide text-2xl sm:text-3xl text-[var(--text-primary)]">
            {t("Heritage & Trophy Timeline", "ঐতিহ্য ও সাফল্যের সময়রেখা")}
          </h2>
        </div>
        <span className="font-[family-name:var(--font-source-code-pro)] text-xs font-semibold px-3 py-1 rounded-full bg-[#135604] text-[#ACF771] self-start">
          {t("33+ Years of Community Spirit", "৩৩+ বছরের সামাজিক ঐক্য")}
        </span>
      </div>

      {/* Horizontal Scrollable Milestone Strip */}
      <div className="flex gap-4 overflow-x-auto pb-2 snap-x">
        {MILESTONES.map((m) => {
          const active = m.year === selectedYear;
          return (
            <button
              key={m.year}
              type="button"
              onClick={() => setSelectedYear(m.year)}
              className={`snap-start min-w-[240px] sm:min-w-[260px] flex-1 text-left rounded-2xl p-4 border transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                active
                  ? "bg-[#22272A] text-white border-[#7AC143] shadow-lg"
                  : "bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-subtle)] hover:border-[#7AC143]"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-[family-name:var(--font-source-code-pro)] font-bold text-lg text-[#7AC143] tabular-nums">
                  {t(m.year, m.yearBn)}
                </span>
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                    active
                      ? "bg-[#7AC143] text-[#183800]"
                      : "bg-[var(--bg-surface-low)] text-[var(--text-muted)]"
                  }`}
                >
                  <MilestoneIcon kind={m.icon} />
                  {t(m.badge, m.badgeBn)}
                </span>
              </div>

              <div>
                <h3 className="font-[family-name:var(--font-radio-canada)] font-bold text-base">
                  {t(m.title, m.titleBn)}
                </h3>
                <p
                  className={`text-xs mt-1 leading-relaxed ${
                    active ? "text-[#DEE4DF]" : "text-[var(--text-muted)]"
                  }`}
                >
                  {t(m.summary, m.summaryBn)}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
