"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  Check,
  Copy,
  MapPin,
  Radio,
  RefreshCw,
  Star,
  Trophy,
  Users,
} from "lucide-react";
import type { Match } from "@/lib/types";
import { getPlayerSlug } from "@/lib/playerSlug";
import CountdownTimer from "./CountdownTimer";
import TeamLogo from "./TeamLogo";
import { useLanguage } from "./LanguageProvider";

function formatDate(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function calcStrikeRate(runs = 0, balls = 0): string {
  if (!balls || balls <= 0) return "0.0";
  return ((runs / balls) * 100).toFixed(1);
}

function calcEconomy(runsConceded = 0, oversStr = ""): string {
  const parsed = Number.parseFloat(oversStr);
  if (!parsed || parsed <= 0) return "0.00";
  const wholeOvers = Math.floor(parsed);
  const balls = Math.round((parsed - wholeOvers) * 10);
  const totalOvers = wholeOvers + balls / 6;
  if (totalOvers <= 0) return "0.00";
  return (runsConceded / totalOvers).toFixed(2);
}

export default function MatchCenterClient({
  initialMatch,
}: {
  initialMatch: Match;
}) {
  const { t } = useLanguage();
  const [match, setMatch] = useState<Match>(initialMatch);
  const [tab, setTab] = useState<"scorecard" | "squad">("scorecard");
  const [copied, setCopied] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const fetchLatest = useCallback(async () => {
    if (!match._id) return;
    setRefreshing(true);
    try {
      const res = await fetch(`/api/matches/${match._id}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const data = await res.json();
        if (data.match) setMatch(data.match);
      }
    } catch {
      // Ignore transient network errors
    } finally {
      setRefreshing(false);
    }
  }, [match._id]);

  useEffect(() => {
    if (match.status !== "live" || !match._id) return;
    const interval = setInterval(() => {
      if (document.visibilityState === "visible") {
        fetchLatest();
      }
    }, 15000);
    return () => clearInterval(interval);
  }, [match.status, match._id, fetchLatest]);

  const handleCopyLink = async () => {
    try {
      const url = window.location.href;
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard errors
    }
  };

  const squad = match.playingSquad || [];
  const isCricket = match.sport === "Cricket";
  const bowlers = squad.filter(
    (p) =>
      Boolean(p.oversBowled && p.oversBowled.trim()) ||
      (p.wickets || 0) > 0 ||
      (p.runsConceded || 0) > 0
  );

  return (
    <div className="max-w-5xl mx-auto w-full px-4 sm:px-6 py-8 sm:py-10 flex flex-col gap-6">
      {/* Top Back + Share Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/matches"
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          {t("Back to All Matches", "সব খেলায় ফিরুন")}
        </Link>

        <div className="flex items-center gap-2">
          {match.status === "live" && (
            <button
              type="button"
              onClick={fetchLatest}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[#7AC143] text-[var(--text-primary)] cursor-pointer"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`}
              />
              {t("Refresh", "রিফ্রেশ")}
            </button>
          )}
          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[#7AC143] text-[var(--text-primary)] cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#387200] dark:text-[#91DA59]" />
                {t("Link Copied!", "লিংক কপি হয়েছে!")}
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                {t("Share Match", "ম্যাচ শেয়ার করুন")}
              </>
            )}
          </button>
        </div>
      </div>

      {/* Cricbuzz-Style Scoreboard Header */}
      <section className="rounded-3xl overflow-hidden bg-gradient-to-br from-[#072202] via-[#103D05] to-[#171D1A] text-white border border-[#7AC143]/40 shadow-2xl p-5 sm:p-8 flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            {match.status === "live" ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-red-600 text-white shadow">
                <Radio className="w-3.5 h-3.5 animate-pulse" />
                {t("LIVE", "লাইভ")}
              </span>
            ) : match.status === "completed" ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#7AC143] text-[#183800]">
                <Trophy className="w-3.5 h-3.5" />
                {match.resultBadge || t("Completed", "সম্পন্ন")}
              </span>
            ) : (
              <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-amber-400 text-[#183800]">
                {t("Upcoming", "আসন্ন")}
              </span>
            )}

            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-white/10 text-[#ACF771]">
              {match.sport}
            </span>
          </div>

          <span className="text-xs text-[#D6E2CB] flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#7AC143]" />
            {t(match.venue, match.venueBn || match.venue)}
          </span>
        </div>

        <div>
          <p className="text-xs uppercase tracking-wider text-[#ACF771] font-semibold">
            {t(match.title, match.titleBn || match.title)}
          </p>
          <p className="text-xs text-[#D6E2CB] mt-1 flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-[#7AC143]" />
            {formatDate(match.matchDate)}
          </p>
        </div>

        {/* Two-Team Scoreboard */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          <div className="rounded-2xl bg-black/35 border border-white/15 p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <TeamLogo name="Pragati Jubo Gosthi" isHome size="lg" />
              <div className="min-w-0">
                <span className="text-[10px] uppercase tracking-wider text-[#ACF771] font-bold block">
                  {t("Home Club", "স্বাগতিক ক্লাব")}
                </span>
                <h1 className="font-[family-name:var(--font-barlow-condensed)] font-bold uppercase text-xl sm:text-2xl text-white truncate">
                  {t("Pragati Jubo Gosthi", "প্রগতি যুব গোষ্ঠী")}
                </h1>
              </div>
            </div>
            <div className="text-right">
              <p className="font-[family-name:var(--font-source-code-pro)] font-bold text-xl sm:text-2xl text-[#ACF771] tabular-nums">
                {match.teamScore ||
                  (match.status === "upcoming"
                    ? t("Scheduled", "নির্ধারিত")
                    : "—")}
              </p>
              {match.teamOvers && (
                <p className="text-xs text-[#D6E2CB] tabular-nums">
                  ({match.teamOvers})
                </p>
              )}
            </div>
          </div>

          <div className="rounded-2xl bg-black/35 border border-white/15 p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <TeamLogo
                name={match.opponent}
                logoUrl={match.opponentLogoUrl}
                size="lg"
              />
              <div className="min-w-0">
                <span className="text-[10px] uppercase tracking-wider text-white/60 font-bold block">
                  {t("Opponent", "প্রতিপক্ষ")}
                </span>
                <h2 className="font-[family-name:var(--font-barlow-condensed)] font-bold uppercase text-xl sm:text-2xl text-white truncate">
                  {t(match.opponent, match.opponentBn || match.opponent)}
                </h2>
              </div>
            </div>
            <div className="text-right">
              <p className="font-[family-name:var(--font-source-code-pro)] font-bold text-xl sm:text-2xl text-white tabular-nums">
                {match.opponentScore ||
                  (match.status === "upcoming"
                    ? t("Scheduled", "নির্ধারিত")
                    : "—")}
              </p>
              {match.opponentOvers && (
                <p className="text-xs text-[#D6E2CB] tabular-nums">
                  ({match.opponentOvers})
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Toss / Live Equation / Result Summary */}
        {(match.tossInfo || match.liveNote || match.scoreSummary || match.notes) && (
          <div className="rounded-xl bg-white/10 border border-white/15 px-4 py-3 text-xs sm:text-sm text-[#EEF5E8] flex flex-col gap-1">
            {match.tossInfo && (
              <p className="text-[#ACF771] font-semibold">{match.tossInfo}</p>
            )}
            {match.liveNote && (
              <p className="font-bold text-white">{match.liveNote}</p>
            )}
            {match.scoreSummary && <p>{match.scoreSummary}</p>}
            {match.notes && !match.scoreSummary && (
              <p className="text-[#D6E2CB]">{match.notes}</p>
            )}
          </div>
        )}

        {match.status === "upcoming" && (
          <div className="pt-1">
            <CountdownTimer
              targetIso={match.matchDate}
              label="Match Starts In"
              labelBn="খেলা শুরু হতে বাকি"
              compact
            />
          </div>
        )}
      </section>

      {/* Cricbuzz Tabs: Scorecard | Playing XI */}
      <div className="flex items-center gap-2 p-1 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] self-start">
        <button
          type="button"
          onClick={() => setTab("scorecard")}
          className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
            tab === "scorecard"
              ? "bg-[#135604] text-white"
              : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          }`}
        >
          {t("Scorecard & Contributions", "স্কোরকার্ড ও অবদান")}
        </button>
        <button
          type="button"
          onClick={() => setTab("squad")}
          className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
            tab === "squad"
              ? "bg-[#135604] text-white"
              : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          }`}
        >
          {t(`Playing XI (${squad.length})`, `একাদশ (${squad.length})`)}
        </button>
      </div>

      {tab === "scorecard" ? (
        <div className="flex flex-col gap-6">
          {squad.length === 0 ? (
            <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 text-center text-sm text-[var(--text-muted)]">
              {t(
                "Playing XI & live player stats will appear here once updated by the Club Admin.",
                "ক্লাব অ্যাডমিন একাদশ ও লাইভ স্কোর আপডেট করলে এখানে খেলোয়াড়দের রান ও উইকেটের বিস্তারিত দেখা যাবে।"
              )}
            </div>
          ) : (
            <>
              {/* Batting & Fielding Scorecard */}
              <div className="rounded-2xl overflow-hidden bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-sm">
                <div className="px-4 py-3 bg-[var(--bg-surface-low)] border-b border-[var(--border-subtle)] flex items-center justify-between">
                  <h3 className="font-[family-name:var(--font-barlow-condensed)] font-bold uppercase tracking-wide text-lg text-[var(--text-primary)]">
                    {isCricket
                      ? t(
                          "Batting & Fielding Contributions",
                          "ব্যাটিং ও ফিল্ডিং অবদান"
                        )
                      : t("Player Contributions", "খেলোয়াড়দের অবদান")}
                  </h3>
                  <span className="text-xs text-[var(--text-muted)]">
                    {t("Click player for profile", "প্রোফাইল দেখতে ক্লিক করুন")}
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-[var(--border-subtle)] text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                        <th className="py-2.5 px-3 sm:px-4">
                          {t("Player", "খেলোয়াড়")}
                        </th>
                        {isCricket ? (
                          <>
                            <th className="py-2.5 px-2.5 text-right">R</th>
                            <th className="py-2.5 px-2.5 text-right">B</th>
                            <th className="py-2.5 px-2.5 text-right">4s</th>
                            <th className="py-2.5 px-2.5 text-right">6s</th>
                            <th className="py-2.5 px-2.5 text-right">SR</th>
                            <th className="py-2.5 px-3 text-right">
                              {t("Catches", "ক্যাচ")}
                            </th>
                          </>
                        ) : (
                          <>
                            <th className="py-2.5 px-3 text-right">
                              {t("Goals", "গোল")}
                            </th>
                            <th className="py-2.5 px-3 text-right">
                              {t("Assists", "অ্যাসিস্ট")}
                            </th>
                          </>
                        )}
                      </tr>
                    </thead>
                    <tbody>
                      {squad.map((p) => (
                        <tr
                          key={p.playerId}
                          className="border-b border-[var(--border-subtle)]/60 hover:bg-[var(--bg-surface-low)] transition-colors"
                        >
                          <td className="py-2.5 px-3 sm:px-4 font-semibold text-[var(--text-primary)]">
                            <Link
                              href={`/players/${getPlayerSlug(p.playerName, p.playerId)}`}
                              className="inline-flex items-center gap-1.5 hover:text-[#387200] dark:hover:text-[#91DA59] hover:underline"
                            >
                              <span className="font-[family-name:var(--font-source-code-pro)] text-[11px] text-[#387200] dark:text-[#91DA59]">
                                #{p.jerseyNumber}
                              </span>
                              <span>{p.playerName}</span>
                              {p.isOut === false && isCricket && (p.runs || 0) > 0 && (
                                <span className="text-[#387200] dark:text-[#91DA59]">
                                  *
                                </span>
                              )}
                              {p.isMotm && (
                                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-400 text-[#183800]">
                                  <Star className="w-2.5 h-2.5 fill-current" />
                                  MOTM
                                </span>
                              )}
                            </Link>
                          </td>
                          {isCricket ? (
                            <>
                              <td className="py-2.5 px-2.5 text-right font-bold tabular-nums text-[var(--text-primary)]">
                                {p.runs ?? 0}
                              </td>
                              <td className="py-2.5 px-2.5 text-right tabular-nums text-[var(--text-muted)]">
                                {p.ballsFaced ?? 0}
                              </td>
                              <td className="py-2.5 px-2.5 text-right tabular-nums text-[var(--text-muted)]">
                                {p.fours ?? 0}
                              </td>
                              <td className="py-2.5 px-2.5 text-right tabular-nums text-[var(--text-muted)]">
                                {p.sixes ?? 0}
                              </td>
                              <td className="py-2.5 px-2.5 text-right tabular-nums text-[var(--text-muted)]">
                                {calcStrikeRate(p.runs, p.ballsFaced)}
                              </td>
                              <td className="py-2.5 px-3 text-right tabular-nums text-[var(--text-muted)]">
                                {p.catches ?? 0}
                              </td>
                            </>
                          ) : (
                            <>
                              <td className="py-2.5 px-3 text-right font-bold tabular-nums text-[var(--text-primary)]">
                                {p.goals ?? 0}
                              </td>
                              <td className="py-2.5 px-3 text-right tabular-nums text-[var(--text-muted)]">
                                {p.assists ?? 0}
                              </td>
                            </>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Bowling Scorecard (Cricket) */}
              {isCricket && bowlers.length > 0 && (
                <div className="rounded-2xl overflow-hidden bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-sm">
                  <div className="px-4 py-3 bg-[var(--bg-surface-low)] border-b border-[var(--border-subtle)]">
                    <h3 className="font-[family-name:var(--font-barlow-condensed)] font-bold uppercase tracking-wide text-lg text-[var(--text-primary)]">
                      {t("Bowling Figures", "বোলিং পরিসংখ্যান")}
                    </h3>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs sm:text-sm">
                      <thead>
                        <tr className="border-b border-[var(--border-subtle)] text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                          <th className="py-2.5 px-3 sm:px-4">
                            {t("Bowler", "বোলার")}
                          </th>
                          <th className="py-2.5 px-2.5 text-right">O</th>
                          <th className="py-2.5 px-2.5 text-right">R</th>
                          <th className="py-2.5 px-2.5 text-right">W</th>
                          <th className="py-2.5 px-3 text-right">ECO</th>
                        </tr>
                      </thead>
                      <tbody>
                        {bowlers.map((p) => (
                          <tr
                            key={`bowl-${p.playerId}`}
                            className="border-b border-[var(--border-subtle)]/60 hover:bg-[var(--bg-surface-low)] transition-colors"
                          >
                            <td className="py-2.5 px-3 sm:px-4 font-semibold text-[var(--text-primary)]">
                              <Link
                                href={`/players/${getPlayerSlug(p.playerName, p.playerId)}`}
                                className="hover:text-[#387200] dark:hover:text-[#91DA59] hover:underline"
                              >
                                #{p.jerseyNumber} {p.playerName}
                              </Link>
                            </td>
                            <td className="py-2.5 px-2.5 text-right tabular-nums text-[var(--text-muted)]">
                              {p.oversBowled || "0"}
                            </td>
                            <td className="py-2.5 px-2.5 text-right tabular-nums text-[var(--text-muted)]">
                              {p.runsConceded ?? 0}
                            </td>
                            <td className="py-2.5 px-2.5 text-right font-bold tabular-nums text-[#387200] dark:text-[#91DA59]">
                              {p.wickets ?? 0}
                            </td>
                            <td className="py-2.5 px-3 text-right tabular-nums text-[var(--text-muted)]">
                              {calcEconomy(p.runsConceded, p.oversBowled)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      ) : (
        <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 flex flex-col gap-4">
          <h3 className="font-[family-name:var(--font-barlow-condensed)] font-bold uppercase tracking-wide text-xl text-[var(--text-primary)] flex items-center gap-2">
            <Users className="w-5 h-5 text-[#7AC143]" />
            {t("Pragati Jubo Gosthi Playing Squad", "প্রগতি যুব গোষ্ঠী একাদশ")}
          </h3>
          {squad.length === 0 ? (
            <p className="text-sm text-[var(--text-muted)]">
              {t(
                "Playing XI has not been announced yet.",
                "একাদশ এখনো ঘোষণা করা হয়নি।"
              )}
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {squad.map((p) => (
                <Link
                  key={`xi-${p.playerId}`}
                  href={`/players/${getPlayerSlug(p.playerName, p.playerId)}`}
                  className="rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] hover:border-[#7AC143] px-4 py-3 flex items-center justify-between gap-2 transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="font-[family-name:var(--font-source-code-pro)] font-bold text-xs px-2 py-0.5 rounded-md bg-[#135604] text-[#ACF771]">
                      #{p.jerseyNumber}
                    </span>
                    <span className="font-semibold text-sm text-[var(--text-primary)] truncate">
                      {p.playerName}
                    </span>
                  </div>
                  {p.isMotm && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-400 text-[#183800]">
                      MOTM
                    </span>
                  )}
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
