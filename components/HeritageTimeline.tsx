"use client";

import { useState } from "react";
import { Award, Flag, Lightbulb, Sparkles, Trophy } from "lucide-react";

interface Milestone {
  year: string;
  title: string;
  summary: string;
  badge: string;
  icon: "flag" | "trophy" | "lightbulb" | "award" | "sparkles";
}

const MILESTONES: Milestone[] = [
  {
    year: "1993",
    title: "Club Founded in the Society",
    summary:
      "Neighborhood youth and elders came together to form Pragati Jubo Gosthi with one shared cricket & football ground.",
    badge: "Founding Year",
    icon: "flag",
  },
  {
    year: "2004",
    title: "First Inter-Society Cup",
    summary:
      "Hosted our inaugural 8-team society cricket & football knockout, drawing packed sidelines every weekend.",
    badge: "Tournament Era",
    icon: "trophy",
  },
  {
    year: "2014",
    title: "Floodlight & Court B Upgrade",
    summary:
      "Installed evening LED towers on the main turf and opened Covered Court B for Badminton and Volleyball.",
    badge: "Night Play",
    icon: "lightbulb",
  },
  {
    year: "2021",
    title: "All-Ages Youth & Kids Academy",
    summary:
      "Launched structured weekend coaching tracks for Kids (6–12) and Youth (13–19) alongside our Seniors morning club.",
    badge: "Every Generation",
    icon: "award",
  },
  {
    year: "2025–26",
    title: "District Champions & Digital Hub",
    summary:
      "Lifted the District Cricket Championship trophy and launched our live club hub for squads, deadlines, and memories.",
    badge: "33+ Years Strong",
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
  const [selectedYear, setSelectedYear] = useState<string>("1993");

  return (
    <section className="rounded-3xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] p-5 sm:p-7 flex flex-col gap-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[#387200] dark:text-[#91DA59]">
            1993 → 2026 Club Journey
          </span>
          <h2 className="font-[family-name:var(--font-barlow-condensed)] font-bold uppercase tracking-wide text-2xl sm:text-3xl text-[var(--text-primary)]">
            Heritage &amp; Trophy Timeline
          </h2>
        </div>
        <span className="font-[family-name:var(--font-source-code-pro)] text-xs font-semibold px-3 py-1 rounded-full bg-[#135604] text-[#ACF771] self-start">
          33+ Years of Community Spirit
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
                  {m.year}
                </span>
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                    active
                      ? "bg-[#7AC143] text-[#183800]"
                      : "bg-[var(--bg-surface-low)] text-[var(--text-muted)]"
                  }`}
                >
                  <MilestoneIcon kind={m.icon} />
                  {m.badge}
                </span>
              </div>

              <div>
                <h3 className="font-[family-name:var(--font-radio-canada)] font-bold text-base">
                  {m.title}
                </h3>
                <p
                  className={`text-xs mt-1 leading-relaxed ${
                    active ? "text-[#DEE4DF]" : "text-[var(--text-muted)]"
                  }`}
                >
                  {m.summary}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
