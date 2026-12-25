"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Calendar,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  ExternalLink,
  MapPin,
  Radio,
  Share2,
  Swords,
  Trophy,
  Users,
} from "lucide-react";
import type { Match } from "@/lib/types";
import { getPlayerSlug } from "@/lib/playerSlug";
import { computeMatchOutcome } from "@/lib/overUtils";
import CountdownTimer from "./CountdownTimer";
import TeamLogo from "./TeamLogo";
import { useLanguage } from "./LanguageProvider";
import { translateFilter } from "@/lib/translateLabel";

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

function buildShareText(m: Match): string {
  if (m.status === "completed") {
    return `🏆 Pragati Jubo Gosthi — Match Result\n${m.title} (${m.sport})\nPragati XI vs ${m.opponent}\nResult: ${m.resultBadge || "Completed"}\n${m.scoreSummary || ""}\nVenue: ${m.venue}`;
  }
  return `🏏 Pragati Jubo Gosthi — Match Alert!\n${m.title} (${m.sport})\nPragati XI vs ${m.opponent}\n📅 Match: ${formatDate(m.matchDate)}\n⏳ Squad Deadline: ${formatDate(m.deadlineDate)}\n📍 Venue: ${m.venue}`;
}

export default function MatchesClient({
  matches,
  seeMoreHref,
  showAllDefault = false,
}: {
  matches: Match[];
  seeMoreHref?: string;
  showAllDefault?: boolean;
}) {
  const { lang, t } = useLanguage();
  const [liveMatches, setLiveMatches] = useState<Match[]>(matches);
  const initialHasActive = matches.some(
    (m) => m.status === "upcoming" || m.status === "live"
  );
  const initialHasCompleted = matches.some((m) => m.status === "completed");
  const [tab, setTab] = useState<"upcoming" | "completed">(
    !initialHasActive && initialHasCompleted ? "completed" : "upcoming"
  );
  const [sportFilter, setSportFilter] = useState("All");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedSquadId, setExpandedSquadId] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(showAllDefault);

  const hasLive = liveMatches.some((m) => m.status === "live");
  const hasUpcoming = liveMatches.some((m) => m.status === "upcoming");

  useEffect(() => {
    if (!hasLive && !hasUpcoming) return;
    const intervalMs = hasLive ? 4000 : 60000;
    const timer = setInterval(async () => {
      if (document.visibilityState !== "visible") return;
      try {
        const res = await fetch("/api/matches");
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.matches)) {
            setLiveMatches(data.matches);
          }
        }
      } catch {
        // Ignore transient network errors
      }
    }, intervalMs);
    return () => clearInterval(timer);
  }, [hasLive, hasUpcoming]);

  const upcomingCount = liveMatches.filter(
    (m) => m.status === "upcoming" || m.status === "live"
  ).length;
  const completedList = liveMatches.filter((m) => m.status === "completed");
  const completedCount = completedList.length;

  const historySummary = useMemo(() => {
    let won = 0;
    let lost = 0;
    let draw = 0;
    for (const m of completedList) {
      const out = computeMatchOutcome(m).outcome;
      if (out === "win") won += 1;
      else if (out === "loss") lost += 1;
      else if (out === "draw") draw += 1;
    }
    return { played: completedList.length, won, lost, draw };
  }, [completedList]);

  const INITIAL_LIMIT = 2;

  const filtered = useMemo(() => {
    return liveMatches
      .filter((m) =>
        tab === "upcoming"
          ? m.status === "upcoming" || m.status === "live"
          : m.status === "completed"
      )
      .filter((m) => sportFilter === "All" || m.sport === sportFilter)
      .sort((a, b) => {
        if (tab === "upcoming") {
          const liveDiff =
            Number(b.status === "live") - Number(a.status === "live");
          if (liveDiff !== 0) return liveDiff;
          return (
            new Date(a.matchDate).getTime() - new Date(b.matchDate).getTime()
          );
        }
        return (
          new Date(b.matchDate).getTime() - new Date(a.matchDate).getTime()
        );
      });
  }, [liveMatches, tab, sportFilter]);

  const visible = showAll ? filtered : filtered.slice(0, INITIAL_LIMIT);

  const handleCopy = async (m: Match) => {
    const key = m._id || m.title;
    try {
      await navigator.clipboard.writeText(buildShareText(m));
      setCopiedId(key);
      setTimeout(() => setCopiedId(null), 2200);
    } catch {
      // Clipboard blocked in non-HTTPS contexts
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-4">
        <div className="inline-flex p-1 rounded-full bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] self-start max-w-full">
          <button
            type="button"
            onClick={() => {
              setTab("upcoming");
              setShowAll(false);
            }}
            className={`px-3.5 sm:px-5 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer min-h-[40px] ${
              tab === "upcoming"
                ? "bg-[#135604] text-white dark:bg-[#91D87A] dark:text-[#063900]"
                : "text-[var(--text-muted)]"
            }`}
          >
            {t(
              `Live & Upcoming (${upcomingCount})`,
              `লাইভ ও আসন্ন (${upcomingCount})`
            )}
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("completed");
              setShowAll(false);
            }}
            className={`px-3.5 sm:px-5 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer min-h-[40px] ${
              tab === "completed"
                ? "bg-[#135604] text-white dark:bg-[#91D87A] dark:text-[#063900]"
                : "text-[var(--text-muted)]"
            }`}
          >
            {t(
              `Match History (${completedCount})`,
              `পূর্ববর্তী ফলাফল (${completedCount})`
            )}
          </button>
        </div>

        {!seeMoreHref ? (
          <div className="flex flex-wrap gap-2">
            {SPORTS.map((sport) => (
              <button
                key={sport}
                type="button"
                onClick={() => {
                  setSportFilter(sport);
                  setShowAll(false);
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  sportFilter === sport
                    ? "bg-[#7AC143] text-[#183800]"
                    : "bg-[var(--bg-surface-low)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                {translateFilter(sport, lang)}
              </button>
            ))}
          </div>
        ) : (
          tab === "completed" &&
          historySummary.played > 0 && (
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
              <span className="px-2.5 py-1 rounded-full bg-[#7AC143]/20 text-[#135604] dark:text-[#ACF771]">
                🏆 {t(`Won: ${historySummary.won}`, `জয়: ${historySummary.won}`)}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-amber-400/20 text-amber-700 dark:text-amber-300">
                🤝 {t(`Draw/Tie: ${historySummary.draw}`, `ড্র: ${historySummary.draw}`)}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-rose-500/15 text-rose-700 dark:text-rose-300">
                {t(`Lost: ${historySummary.lost}`, `হার: ${historySummary.lost}`)}
              </span>
            </div>
          )
        )}
      </div>

      {!seeMoreHref && tab === "completed" && historySummary.played > 0 && (
        <div className="flex flex-wrap items-center gap-2.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-4 py-3 text-xs font-bold">
          <span className="text-[var(--text-muted)] uppercase tracking-wider mr-1">
            {t("Club Match Record:", "ক্লাবের রেকর্ড:")}
          </span>
          <span className="px-3 py-1 rounded-full bg-[var(--bg-surface-low)] text-[var(--text-primary)]">
            {t(`Played: ${historySummary.played}`, `মোট খেলা: ${historySummary.played}`)}
          </span>
          <span className="px-3 py-1 rounded-full bg-[#7AC143]/20 text-[#135604] dark:text-[#ACF771]">
            🏆 {t(`Won: ${historySummary.won}`, `জয়: ${historySummary.won}`)}
          </span>
          <span className="px-3 py-1 rounded-full bg-amber-400/20 text-amber-700 dark:text-amber-300">
            🤝 {t(`Draw / Tie: ${historySummary.draw}`, `ড্র / টাই: ${historySummary.draw}`)}
          </span>
          <span className="px-3 py-1 rounded-full bg-rose-500/15 text-rose-700 dark:text-rose-300">
            {t(`Lost: ${historySummary.lost}`, `হার: ${historySummary.lost}`)}
          </span>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="text-center py-16 rounded-2xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <p className="text-[var(--text-muted)]">
            No {tab} matches found for this filter.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {visible.map((m) => {
            const key = m._id || m.title;
            const isCopied = copiedId === key;
            const waHref = `https://wa.me/?text=${encodeURIComponent(
              buildShareText(m)
            )}`;

            return (
              <div
                key={key}
                className="pjg-card-glow rounded-3xl bg-[var(--bg-surface)] border-2 border-[var(--border-subtle)] hover:border-[#7AC143] transition-colors p-6 flex flex-col gap-4 justify-between"
              >
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#135604] text-white dark:bg-[#2E6F1E] dark:text-[#A8F08E]">
                      {translateFilter(m.sport, lang)}
                    </span>
                    {m.status === "live" ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-red-600 text-white shadow">
                        <Radio className="w-3.5 h-3.5 animate-pulse" />
                        {t("LIVE NOW", "সরাসরি লাইভ")}
                      </span>
                    ) : m.status === "upcoming" ? (
                      <CountdownTimer
                        targetIso={m.matchDate}
                        label="Match Starts In"
                        labelBn="খেলা শুরু হতে বাকি"
                        compact
                      />
                    ) : (() => {
                      const out = computeMatchOutcome(m);
                      return (
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                            out.outcome === "draw"
                              ? "bg-amber-400 text-[#183800]"
                              : out.outcome === "loss"
                              ? "bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30"
                              : "bg-[#ACF771] text-[#183800]"
                          }`}
                        >
                          {out.outcome === "draw" ? (
                            <span>🤝</span>
                          ) : (
                            <Trophy className="w-3.5 h-3.5" />
                          )}
                          {t(out.badge, out.badgeBn)}
                        </span>
                      );
                    })()}
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] line-clamp-1">
                      {t(m.title, m.titleBn || m.title)}
                    </p>

                    {/* Athletic VS Face-Off Card (Fixed Height for Uniform Alignment) */}
                    <div className="pjg-vs-wave relative overflow-hidden mt-3 rounded-2xl bg-gradient-to-br from-[#07260D] via-[#0B3314] to-[#081E12] border border-[#4ADE80]/60 px-4 py-4 min-h-[128px] sm:min-h-[136px] flex flex-col justify-center gap-3 shadow-lg">
                      <div className="relative z-10 grid grid-cols-[1fr_auto_1fr] items-start gap-2 sm:gap-3">
                        {/* Home Club */}
                        <div className="flex flex-col items-center text-center gap-2 min-w-0">
                          <TeamLogo name="Pragati Jubo Gosthi" isHome size="lg" />
                          <span className="font-[family-name:var(--font-barlow-condensed)] font-bold uppercase text-base sm:text-lg leading-tight text-white line-clamp-2 min-h-[2.3rem] flex items-center justify-center">
                            {t("Pragati Jubo Gosthi", "প্রগতি যুব গোষ্ঠী")}
                          </span>
                          {(m.teamScore || m.status === "live") && (
                            <span className="font-[family-name:var(--font-source-code-pro)] text-xs sm:text-sm font-bold text-[#ACF771] tabular-nums">
                              {m.teamScore || "0/0"}
                              {m.teamOvers ? ` (${m.teamOvers})` : ""}
                            </span>
                          )}
                        </div>

                        {/* Center Glowing VS Badge */}
                        <div className="flex flex-col items-center justify-center px-1 pt-2">
                          <span className="w-11 h-11 rounded-full bg-[#135604] text-white font-sans font-black text-base sm:text-lg tracking-wider flex items-center justify-center border-2 border-[#7AC143] shadow-[0_0_18px_rgba(122,193,67,0.5)]">
                            VS
                          </span>
                        </div>

                        {/* Opponent Club */}
                        <div className="flex flex-col items-center text-center gap-2 min-w-0">
                          <TeamLogo
                            name={m.opponent}
                            logoUrl={m.opponentLogoUrl}
                            size="lg"
                          />
                          <span className="font-[family-name:var(--font-barlow-condensed)] font-bold uppercase text-base sm:text-lg leading-tight text-white line-clamp-2 min-h-[2.3rem] flex items-center justify-center">
                            {t(m.opponent, m.opponentBn || m.opponent)}
                          </span>
                          {(m.opponentScore || m.status === "live") && (
                            <span className="font-[family-name:var(--font-source-code-pro)] text-xs sm:text-sm font-bold text-[#ACF771] tabular-nums">
                              {m.opponentScore || "0/0"}
                              {m.opponentOvers ? ` (${m.opponentOvers})` : ""}
                            </span>
                          )}
                        </div>
                      </div>

                      {m.liveNote && m.status === "live" && (
                        <p className="relative z-10 text-[11px] text-center font-semibold text-[#ACF771] pt-2 border-t border-white/15">
                          {m.liveNote}
                        </p>
                      )}
                    </div>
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

                  {m.playingSquad && m.playingSquad.length > 0 && (
                    <div className="flex flex-col gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedSquadId((cur) =>
                            cur === (m._id || m.title)
                              ? null
                              : m._id || m.title
                          )
                        }
                        className="self-start inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-[#7AC143]/15 text-[#135604] dark:text-[#91DA59] border border-[#7AC143]/35 hover:bg-[#7AC143]/25 transition-colors cursor-pointer"
                      >
                        <Users className="w-3.5 h-3.5" />
                        {m.status === "completed"
                          ? t(
                              `Scorecard & Squad (${m.playingSquad.length})`,
                              `স্কোরকার্ড ও একাদশ (${m.playingSquad.length}জন)`
                            )
                          : t(
                              `Playing Squad (${m.playingSquad.length})`,
                              `ঘোষিত একাদশ (${m.playingSquad.length}জন)`
                            )}
                        {expandedSquadId === (m._id || m.title) ? (
                          <ChevronUp className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" />
                        )}
                      </button>

                      {expandedSquadId === (m._id || m.title) && (
                        <div className="rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] p-3 flex flex-col gap-1.5">
                          {m.playingSquad.map((s) => (
                            <div
                              key={s.playerId}
                              className="flex items-center justify-between gap-2 text-xs py-1 border-b border-[var(--border-subtle)]/50 last:border-b-0"
                            >
                              <Link
                                href={`/players/${getPlayerSlug(s.playerName, s.playerId)}`}
                                className="font-semibold text-[var(--text-primary)] hover:text-[#387200] dark:hover:text-[#91DA59] truncate"
                              >
                                #{s.jerseyNumber} {s.playerName}{" "}
                                {s.isMotm ? "🏆" : ""}
                              </Link>
                              {m.status === "completed" && (
                                <span className="font-[family-name:var(--font-source-code-pro)] text-[11px] font-semibold text-[#387200] dark:text-[#ACF771] shrink-0">
                                  {m.sport === "Football"
                                    ? `${s.goals || 0}G • ${s.assists || 0}A`
                                    : `${s.runs || 0}R • ${s.wickets || 0}W • ${s.catches || 0}C`}
                                </span>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t border-[var(--border-subtle)] flex flex-col gap-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
                    <span className="inline-flex items-center gap-1.5 font-[family-name:var(--font-source-code-pro)] tabular-nums">
                      <Calendar className="w-3.5 h-3.5 text-[#7AC143]" />
                      {formatDate(m.matchDate)}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#7AC143]" />
                      {t(m.venue, m.venueBn || m.venue)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopy(m)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold bg-[var(--bg-surface-low)] hover:bg-[#7AC143] hover:text-[#183800] text-[var(--text-primary)] border border-[var(--border-subtle)] transition-colors cursor-pointer min-h-[36px]"
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#135604]" />
                          {t("Copied!", "কপি হয়েছে!")}
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          {t("Copy Details", "বিস্তারিত কপি")}
                        </>
                      )}
                    </button>

                    {m._id && (
                      <Link
                        href={`/matches/${m._id}`}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold bg-[#7AC143] text-[#183800] hover:bg-[#ACF771] transition-colors min-h-[36px]"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        {m.status === "live"
                          ? t("Live Scorecard", "লাইভ স্কোরকার্ড")
                          : t("Match Details", "ম্যাচের বিস্তারিত")}
                      </Link>
                    )}

                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold bg-[#135604] text-white hover:bg-[#2E6F1E] transition-colors min-h-[36px]"
                    >
                      <Share2 className="w-3.5 h-3.5 text-[#ACF771]" />
                      {t("Share on WhatsApp", "হোয়াটসঅ্যাপে শেয়ার")}
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {filtered.length > INITIAL_LIMIT && (
        <div className="flex justify-center">
          {seeMoreHref ? (
            <Link
              href={seeMoreHref}
              className="px-6 py-2.5 rounded-full text-sm font-semibold bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[#7AC143] text-[var(--text-primary)] transition-colors"
            >
              {t(
                `See More Matches (${filtered.length - INITIAL_LIMIT} more) →`,
                `আরও খেলা দেখুন (${filtered.length - INITIAL_LIMIT}টি) →`
              )}
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => setShowAll((v) => !v)}
              className="px-6 py-2.5 rounded-full text-sm font-semibold bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[#7AC143] text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              {showAll
                ? t("Show Less", "কম দেখুন")
                : t(
                    `See More Matches (${filtered.length - INITIAL_LIMIT} more)`,
                    `আরও খেলা দেখুন (${filtered.length - INITIAL_LIMIT}টি)`
                  )}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
