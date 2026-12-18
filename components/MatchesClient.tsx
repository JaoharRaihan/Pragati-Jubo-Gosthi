"use client";

import { useMemo, useState } from "react";
import { Calendar, MapPin, Trophy, Swords } from "lucide-react";
import type { Match } from "@/lib/types";
import CountdownTimer from "./CountdownTimer";

const SPORTS = [
  "All",
  "Cricket",
  "Football",
  "Badminton",
  "Volleyball",
  "Hadudu",
  "Multi-Sport",
];

function formatDate(iso: string) {
  return new Date(iso).toLocaleString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function MatchesClient({ matches }: { matches: Match[] }) {
  const [tab, setTab] = useState<"upcoming" | "completed">("upcoming");
  const [sportFilter, setSportFilter] = useState("All");

  const filtered = useMemo(() => {
    return matches
      .filter((m) => m.status === tab)
      .filter((m) => sportFilter === "All" || m.sport === sportFilter)
      .sort((a, b) =>
        tab === "upcoming"
          ? new Date(a.matchDate).getTime() - new Date(b.matchDate).getTime()
          : new Date(b.matchDate).getTime() - new Date(a.matchDate).getTime()
      );
  }, [matches, tab, sportFilter]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-4">
        <div className="inline-flex p-1 rounded-full bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] self-start">
          <button
            type="button"
            onClick={() => setTab("upcoming")}
            className={`px-5 py-2 rounded-full text-sm font-semibold transition-all ${
              tab === "upcoming"
                ? "bg-[#135604] text-white dark:bg-[#91D87A] dark:text-[#063900]"
                : "text-[var(--text-muted)]"
            }`}
          >
            Upcoming &amp; Deadlines
          </button>
          <button
            type="button"
            onClick={() => setTab("completed")}
            className={`px-5 py-2 rounded-full text-sm font-semibold transition-all ${
              tab === "completed"
                ? "bg-[#135604] text-white dark:bg-[#91D87A] dark:text-[#063900]"
                : "text-[var(--text-muted)]"
            }`}
          >
            Past Results
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {SPORTS.map((sport) => (
            <button
              key={sport}
              type="button"
              onClick={() => setSportFilter(sport)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                sportFilter === sport
                  ? "bg-[#7AC143] text-[#183800]"
                  : "bg-[var(--bg-surface-low)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              {sport}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-16 rounded-2xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <p className="text-[var(--text-muted)]">
            No {tab} matches found for this filter.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filtered.map((m) => (
            <div
              key={m._id || m.title}
              className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 flex flex-col gap-4 justify-between"
            >
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#135604] text-white dark:bg-[#2E6F1E] dark:text-[#A8F08E]">
                    {m.sport}
                  </span>
                  {m.status === "upcoming" ? (
                    <CountdownTimer
                      targetIso={m.deadlineDate}
                      label="Squad Deadline"
                      compact
                    />
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#ACF771] text-[#183800]">
                      <Trophy className="w-3.5 h-3.5" />
                      {m.resultBadge || "Completed"}
                    </span>
                  )}
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    {m.title}
                  </p>
                  <h3 className="font-[family-name:var(--font-radio-canada)] font-bold text-xl text-[var(--text-primary)] mt-0.5 flex items-center gap-2">
                    <Swords className="w-5 h-5 text-[#7AC143] shrink-0" />
                    Pragati Jubo Gosthi vs. {m.opponent}
                  </h3>
                </div>

                {m.status === "completed" && m.scoreSummary && (
                  <div className="rounded-xl bg-[var(--bg-surface-low)] px-4 py-3 font-[family-name:var(--font-source-code-pro)] text-sm font-semibold text-[#135604] dark:text-[#91D87A]">
                    {m.scoreSummary}
                  </div>
                )}

                {m.notes && (
                  <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                    {m.notes}
                  </p>
                )}
              </div>

              <div className="pt-4 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
                <span className="inline-flex items-center gap-1.5 font-[family-name:var(--font-source-code-pro)] tabular-nums">
                  <Calendar className="w-3.5 h-3.5 text-[#7AC143]" />
                  {formatDate(m.matchDate)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#7AC143]" />
                  {m.venue}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
