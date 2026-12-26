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
import type { Match, MatchPlayerStat } from "@/lib/types";
import { getPlayerSlug } from "@/lib/playerSlug";
import {
  computeChaseSummary,
  computeManOfTheMatch,
  computeMatchOutcome,
  groupBallsIntoOvers,
  isFreeHitNext,
} from "@/lib/overUtils";
import { computeTeamAnalysis } from "@/lib/matchAnalysis";
import { parseLiveStreamUrl } from "@/lib/streamUtils";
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

function calcRunRate(scoreStr = "", oversStr = ""): string | null {
  const runs = Number.parseInt((scoreStr || "").split("/")[0] || "0", 10);
  const cleanOvers = (oversStr || "").replace(/[^\d.]/g, "");
  const parsed = Number.parseFloat(cleanOvers);
  if (!runs || !parsed || parsed <= 0) return null;
  const wholeOvers = Math.floor(parsed);
  const balls = Math.round((parsed - wholeOvers) * 10);
  const totalOvers = wholeOvers + balls / 6;
  if (totalOvers <= 0) return null;
  return (runs / totalOvers).toFixed(2);
}

export default function MatchCenterClient({
  initialMatch,
}: {
  initialMatch: Match;
}) {
  const { t } = useLanguage();
  const [match, setMatch] = useState<Match>(initialMatch);
  const [tab, setTab] = useState<"pragati" | "opponent" | "squad">(
    initialMatch.status === "live" && initialMatch.battingTeam === "opponent"
      ? "opponent"
      : "pragati"
  );
  const [copied, setCopied] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const fetchLatest = useCallback(async () => {
    if (!match._id) return;
    setRefreshing(true);
    try {
      const res = await fetch(`/api/matches/${match._id}`);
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
    if (!match._id || match.status === "completed") return;
    const intervalMs = match.status === "live" ? 3000 : 12000;
    const interval = setInterval(() => {
      if (document.visibilityState === "visible") {
        fetchLatest();
      }
    }, intervalMs);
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
  const oppSquad = match.opponentSquad || [];
  const isCricket = match.sport === "Cricket";

  const renderInningsScorecard = ({
    teamName,
    playersList,
    teamScoreText,
    teamOversText,
    extras = 0,
    isHomeTeam,
    bowlingSourceList,
    bowlingTeamName,
  }: {
    teamName: string;
    playersList: MatchPlayerStat[];
    teamScoreText?: string;
    teamOversText?: string;
    extras?: number;
    isHomeTeam: boolean;
    bowlingSourceList: MatchPlayerStat[];
    bowlingTeamName: string;
  }) => {
    const batRuns = playersList.reduce((sum, p) => sum + (p.runs || 0), 0);
    const totalRuns = batRuns + (extras || 0);
    const bowlers = bowlingSourceList.filter(
      (p) =>
        Boolean(p.oversBowled && p.oversBowled.trim()) ||
        (p.wickets || 0) > 0 ||
        (p.runsConceded || 0) > 0
    );

    return (
      <div className="flex flex-col gap-6">
        {playersList.length === 0 ? (
          <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 text-center text-sm text-[var(--text-muted)]">
            {t(
              `Player batting & bowling stats for ${teamName} will appear here once updated by the Club Admin.`,
              `${teamName}-এর খেলোয়াড়দের ব্যাটিং ও বোলিং পরিসংখ্যান অ্যাডমিন আপডেট করলে এখানে দেখা যাবে।`
            )}
          </div>
        ) : (
          <div className="rounded-2xl overflow-hidden bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-sm">
            <div className="px-4 py-3 bg-gradient-to-r from-[#0B3502] to-[#142619] text-white flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <TeamLogo
                  name={teamName}
                  logoUrl={isHomeTeam ? undefined : match.opponentLogoUrl}
                  isHome={isHomeTeam}
                  size="sm"
                />
                <div>
                  <h3 className="font-[family-name:var(--font-barlow-condensed)] font-bold uppercase tracking-wide text-lg text-white leading-none">
                    {isCricket
                      ? t(
                          `${teamName} — Batting`,
                          `${teamName} — ব্যাটিং`
                        )
                      : t(
                          `${teamName} — Player Contributions`,
                          `${teamName} — খেলোয়াড়দের অবদান`
                        )}
                  </h3>
                  {isHomeTeam && (
                    <span className="text-[11px] text-white/65">
                      {t("Click player for profile", "প্রোফাইল দেখতে ক্লিক করুন")}
                    </span>
                  )}
                </div>
              </div>
              <div className="text-right">
                <span className="font-[family-name:var(--font-source-code-pro)] font-bold text-base sm:text-lg text-[#FDE047] tabular-nums">
                  {teamScoreText || `${totalRuns}`}
                  {teamOversText ? ` (${teamOversText})` : ""}
                </span>
                {isCricket && extras > 0 && (
                  <p className="text-[11px] text-white/75">
                    {t(`Extras: ${extras}`, `অতিরিক্ত: ${extras}`)}
                  </p>
                )}
              </div>
            </div>

            <div className="overflow-x-auto">
              {(() => {
                const battedPlayers = isCricket
                  ? playersList.filter(
                      (p) =>
                        (p.ballsFaced || 0) > 0 ||
                        (p.runs || 0) > 0 ||
                        p.isOut === true ||
                        p.playerName === match.strikerName ||
                        p.playerName === match.nonStrikerName
                    )
                  : playersList;
                const yetToBatPlayers = isCricket
                  ? playersList.filter((p) => !battedPlayers.includes(p))
                  : [];
                const displayRows =
                  battedPlayers.length > 0 ? battedPlayers : playersList;

                return (
                  <>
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
                              <th className="py-2.5 px-2 text-right">1s</th>
                              <th className="py-2.5 px-2 text-right">2s</th>
                              <th className="py-2.5 px-2 text-right">3s</th>
                              <th className="py-2.5 px-2 text-right">4s</th>
                              <th className="py-2.5 px-2 text-right">6s</th>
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
                        {displayRows.map((p) => {
                          const isBattingNow =
                            isCricket &&
                            match.status === "live" &&
                            !p.isOut &&
                            (p.playerName === match.strikerName ||
                              p.playerName === match.nonStrikerName);
                          return (
                            <tr
                              key={`${p.playerId}-${p.playerName}`}
                              className={`border-b border-[var(--border-subtle)]/60 transition-colors ${
                                isBattingNow
                                  ? "bg-[#7AC143]/10 hover:bg-[#7AC143]/15"
                                  : "hover:bg-[var(--bg-surface-low)]"
                              }`}
                            >
                              <td className="py-2.5 px-3 sm:px-4 font-semibold text-[var(--text-primary)]">
                                <div className="flex flex-col gap-0.5">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    {isHomeTeam ? (
                                      <Link
                                        href={`/players/${getPlayerSlug(p.playerName, p.playerId)}`}
                                        className="inline-flex items-center gap-1.5 hover:text-[#387200] dark:hover:text-[#91DA59] hover:underline"
                                      >
                                        <span className="font-[family-name:var(--font-source-code-pro)] text-[11px] text-[#387200] dark:text-[#91DA59]">
                                          #{p.jerseyNumber}
                                        </span>
                                        <span>{p.playerName}</span>
                                      </Link>
                                    ) : (
                                      <span>{p.playerName}</span>
                                    )}
                                    {p.isOut === true && isCricket && !p.dismissalText && (
                                      <span className="px-1.5 py-0.5 rounded text-[10px] font-bold uppercase bg-red-500/15 text-red-600 dark:text-red-400">
                                        out
                                      </span>
                                    )}
                                    {isBattingNow && (
                                      <span className="px-1.5 py-0.5 rounded text-[10px] font-bold uppercase bg-[#135604] text-[#ACF771]">
                                        {p.playerName === match.strikerName
                                          ? "Batting*"
                                          : "Batting"}
                                      </span>
                                    )}
                                    {p.isMotm && (
                                      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-400 text-[#183800]">
                                        <Star className="w-2.5 h-2.5 fill-current" />
                                        MOTM
                                      </span>
                                    )}
                                  </div>
                                  {isCricket && (p.dismissalText || (!p.isOut && ((p.ballsFaced || 0) > 0 || isBattingNow))) && (
                                    <span className="text-[11px] font-normal text-[var(--text-muted)]">
                                      {p.dismissalText ? p.dismissalText : "not out"}
                                    </span>
                                  )}
                                </div>
                              </td>
                              {isCricket ? (
                                <>
                                  <td className="py-2.5 px-2.5 text-right font-bold tabular-nums text-[var(--text-primary)]">
                                    {p.runs ?? 0}
                                  </td>
                                  <td className="py-2.5 px-2.5 text-right tabular-nums text-[var(--text-muted)]">
                                    {p.ballsFaced ?? 0}
                                  </td>
                                  <td className="py-2.5 px-2 text-right tabular-nums text-[var(--text-muted)]">
                                    {p.ones ?? 0}
                                  </td>
                                  <td className="py-2.5 px-2 text-right tabular-nums text-[var(--text-muted)]">
                                    {p.twos ?? 0}
                                  </td>
                                  <td className="py-2.5 px-2 text-right tabular-nums text-[var(--text-muted)]">
                                    {p.threes ?? 0}
                                  </td>
                                  <td className="py-2.5 px-2 text-right tabular-nums text-[var(--text-muted)]">
                                    {p.fours ?? 0}
                                  </td>
                                  <td className="py-2.5 px-2 text-right tabular-nums text-[var(--text-muted)]">
                                    {p.sixes ?? 0}
                                  </td>
                                  <td className="py-2.5 px-2.5 text-right tabular-nums text-[var(--text-muted)]">
                                    {calcStrikeRate(p.runs, p.ballsFaced)}
                                  </td>
                                  <td className="py-2.5 px-3 text-right tabular-nums text-[var(--text-muted)]">
                                    {p.catches ?? 0}
                                    {(p.runOuts || 0) > 0 && (
                                      <span className="ml-1 text-[10px] font-semibold text-amber-600 dark:text-amber-400">
                                        +{p.runOuts}RO
                                      </span>
                                    )}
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
                          );
                        })}
                        {isCricket && (
                          <tr className="bg-[var(--bg-surface-low)] font-bold text-[var(--text-primary)]">
                            <td className="py-2.5 px-3 sm:px-4">
                              {t("Total", "মোট")}
                              {extras > 0
                                ? ` (${t("Extras", "অতিরিক্ত")}: ${extras})`
                                : ""}
                            </td>
                            <td
                              colSpan={9}
                              className="py-2.5 px-3 text-right font-[family-name:var(--font-source-code-pro)] text-[#135604] dark:text-[#91DA59]"
                            >
                              {teamScoreText ||
                                `${totalRuns} ${t("Runs", "রান")}`}
                              {teamOversText ? ` (${teamOversText})` : ""}
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>

                    {yetToBatPlayers.length > 0 && (
                      <div className="px-4 py-3 bg-[var(--bg-surface-low)]/60 border-t border-[var(--border-subtle)] flex flex-wrap items-center gap-1.5 text-xs">
                        <span className="font-bold text-[var(--text-muted)] mr-1">
                          {t("Yet to Bat:", "বাকি ব্যাটসম্যান:")}
                        </span>
                        {yetToBatPlayers.map((p) => (
                          <span
                            key={`ytb-${p.playerId}-${p.playerName}`}
                            className="px-2 py-0.5 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)] font-medium"
                          >
                            {isHomeTeam ? `#${p.jerseyNumber} ` : ""}
                            {p.playerName}
                          </span>
                        ))}
                      </div>
                    )}
                  </>
                );
              })()}
            </div>
          </div>
        )}

        {/* Bowling Figures (Always visible for Cricket) */}
        {isCricket && (
          <div className="rounded-2xl overflow-hidden bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-sm">
            <div className="px-4 py-3 bg-gradient-to-r from-[#0B3502] to-[#142619] text-white flex items-center justify-between gap-2">
              <h3 className="font-[family-name:var(--font-barlow-condensed)] font-bold uppercase tracking-wide text-lg text-white">
                {t(
                  `${bowlingTeamName} — Bowling`,
                  `${bowlingTeamName} — বোলিং`
                )}
              </h3>
              <span className="text-[11px] text-white/70 font-semibold">
                {t("Wickets & Economy", "উইকেট ও ইকোনমি")}
              </span>
            </div>
            {bowlers.length === 0 ? (
              <p className="p-4 text-xs sm:text-sm text-[var(--text-muted)]">
                {t(
                  `Bowler overs & wickets for ${bowlingTeamName} will appear here once updated in Admin.`,
                  `${bowlingTeamName}-এর বোলারদের ওভার ও উইকেট অ্যাডমিন আপডেট করলে এখানে দেখা যাবে।`
                )}
              </p>
            ) : (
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
                    {bowlers.map((p) => {
                      const isBowlingNow =
                        match.status === "live" &&
                        p.playerName === match.bowlerName;
                      return (
                        <tr
                          key={`bowl-${p.playerId}-${p.playerName}`}
                          className={`border-b border-[var(--border-subtle)]/60 transition-colors ${
                            isBowlingNow
                              ? "bg-[#7AC143]/10 hover:bg-[#7AC143]/15"
                              : "hover:bg-[var(--bg-surface-low)]"
                          }`}
                        >
                          <td className="py-2.5 px-3 sm:px-4 font-semibold text-[var(--text-primary)]">
                            <div className="flex flex-wrap items-center gap-1.5">
                              {!isHomeTeam ? (
                                <Link
                                  href={`/players/${getPlayerSlug(p.playerName, p.playerId)}`}
                                  className="hover:text-[#387200] dark:hover:text-[#91DA59] hover:underline"
                                >
                                  #{p.jerseyNumber} {p.playerName}
                                </Link>
                              ) : (
                                <span>{p.playerName}</span>
                              )}
                              {isBowlingNow && (
                                <span className="px-1.5 py-0.5 rounded text-[10px] font-bold uppercase bg-[#135604] text-[#ACF771]">
                                  ⚾ {t("Bowling", "বোলিং")}
                                </span>
                              )}
                            </div>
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
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-8 sm:py-10 flex flex-col gap-6">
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

      {/* Live Video Stream Player (YouTube / Facebook Live) */}
      {(() => {
        const parsedStream = parseLiveStreamUrl(match.liveStreamUrl);
        if (!parsedStream) return null;
        return (
          <section className="rounded-2xl overflow-hidden bg-[#061A09] border border-[#7AC143]/50 shadow-xl">
            <div className="px-4 py-2.5 bg-black/50 border-b border-white/10 flex items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 font-bold text-white">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                {parsedStream.provider === "youtube"
                  ? t("YouTube Live Broadcast", "ইউটিউব লাইভ সম্প্রচার")
                  : parsedStream.provider === "facebook"
                  ? t("Facebook Live Broadcast", "ফেসবুক লাইভ সম্প্রচার")
                  : t("Live Match Broadcast", "সরাসরি ম্যাচ সম্প্রচার")}
              </span>
              <a
                href={parsedStream.originalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#ACF771] font-semibold hover:underline"
              >
                {t("Open in App ↗", "অ্যাপে দেখুন ↗")}
              </a>
            </div>
            {parsedStream.embedUrl ? (
              <div className="relative w-full aspect-video bg-black">
                <iframe
                  src={parsedStream.embedUrl}
                  title={`${match.title} Live Stream`}
                  allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                  allowFullScreen
                  className="absolute inset-0 w-full h-full border-0"
                />
              </div>
            ) : (
              <div className="p-5 text-center">
                <a
                  href={parsedStream.originalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-red-600 text-white text-xs font-bold"
                >
                  {t("Watch Live Stream ↗", "লাইভ ভিডিও দেখুন ↗")}
                </a>
              </div>
            )}
          </section>
        );
      })()}

      {/* Cricbuzz-Style Broadcast Scoreboard Header */}
      <section className="pjg-vs-wave relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#06220A] via-[#0E3912] to-[#081A10] text-white border border-[#4ADE80]/50 shadow-2xl p-5 sm:p-8 flex flex-col gap-5">
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            {match.status === "live" ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-red-600 text-white shadow">
                <Radio className="w-3.5 h-3.5 animate-pulse" />
                {t("LIVE", "লাইভ")}
              </span>
            ) : match.status === "completed" ? (() => {
              const out = computeMatchOutcome(match);
              return (
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                    out.outcome === "draw"
                      ? "bg-amber-400 text-[#183800]"
                      : out.outcome === "loss"
                      ? "bg-rose-500 text-white"
                      : "bg-[#7AC143] text-[#183800]"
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
            })() : (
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

        <div className="relative z-10">
          <p className="text-xs uppercase tracking-wider text-[#FDE047] font-semibold">
            {t(match.title, match.titleBn || match.title)}
          </p>
          <p className="text-xs text-[#D6E2CB] mt-1 flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-[#7AC143]" />
            {formatDate(match.matchDate)}
          </p>
        </div>

        {/* Two-Team VS Broadcast Scoreboard */}
        {(() => {
          const chase = isCricket ? computeChaseSummary(match) : null;
          return (
            chase?.headline && (
              <div className="relative z-10 rounded-xl bg-[#FACC15]/15 border border-[#FACC15]/50 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-bold text-[#FDE047]">
                <span>🎯 {t(chase.headline, chase.headlineBn)}</span>
                {match.totalOvers ? (
                  <span className="text-[11px] font-semibold text-white/80">
                    ({match.totalOvers} {t("Ov Match", "ওভারের ম্যাচ")})
                  </span>
                ) : null}
              </div>
            )
          );
        })()}

        <div className="relative z-10 grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-center gap-3 sm:gap-4">
          <div className="rounded-2xl bg-black/40 border border-white/15 p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <TeamLogo name="Pragati Jubo Gosthi" isHome size="lg" />
              <div className="min-w-0">
                <span className="text-[10px] uppercase tracking-wider text-[#ACF771] font-bold flex items-center gap-1.5">
                  {t("Home Club", "স্বাগতিক ক্লাব")}
                  {match.status === "live" &&
                    match.battingTeam !== "opponent" && (
                      <span className="px-1.5 py-0.5 rounded bg-[#7AC143] text-[#183800] text-[9px]">
                        🏏 {t("Batting", "ব্যাটিং")}
                      </span>
                    )}
                </span>
                <h1 className="font-[family-name:var(--font-barlow-condensed)] font-bold uppercase text-xl sm:text-2xl text-white truncate">
                  {t("Pragati Jubo Gosthi", "প্রগতি যুব গোষ্ঠী")}
                </h1>
              </div>
            </div>
            <div className="text-right shrink-0">
              <p className="font-[family-name:var(--font-source-code-pro)] font-bold text-xl sm:text-2xl text-[#FDE047] tabular-nums">
                {match.teamScore || "0/0"}
              </p>
              <p className="text-xs text-[#D6E2CB] tabular-nums">
                ({match.teamOvers || "0.0 Ov"})
              </p>
            </div>
          </div>

          <div className="hidden md:flex items-center justify-center">
            <span className="w-11 h-11 rounded-full bg-[#135604] text-white font-sans font-black text-base tracking-wider flex items-center justify-center border-2 border-[#7AC143] shadow-[0_0_18px_rgba(122,193,67,0.5)]">
              VS
            </span>
          </div>

          <div className="rounded-2xl bg-black/40 border border-white/15 p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <TeamLogo
                name={match.opponent}
                logoUrl={match.opponentLogoUrl}
                size="lg"
              />
              <div className="min-w-0">
                <span className="text-[10px] uppercase tracking-wider text-white/65 font-bold flex items-center gap-1.5">
                  {t("Opponent", "প্রতিপক্ষ")}
                  {match.status === "live" &&
                    match.battingTeam === "opponent" && (
                      <span className="px-1.5 py-0.5 rounded bg-[#7AC143] text-[#183800] text-[9px]">
                        🏏 {t("Batting", "ব্যাটিং")}
                      </span>
                    )}
                </span>
                <h2 className="font-[family-name:var(--font-barlow-condensed)] font-bold uppercase text-xl sm:text-2xl text-white truncate">
                  {t(match.opponent, match.opponentBn || match.opponent)}
                </h2>
              </div>
            </div>
            <div className="text-right shrink-0">
              <p className="font-[family-name:var(--font-source-code-pro)] font-bold text-xl sm:text-2xl text-white tabular-nums">
                {match.opponentScore || "0/0"}
              </p>
              <p className="text-xs text-[#D6E2CB] tabular-nums">
                ({match.opponentOvers || "0.0 Ov"})
              </p>
            </div>
          </div>
        </div>

        {/* Live At-the-Crease, CRR & Recent Balls Strip */}
        {match.status === "live" &&
          (match.strikerName ||
            match.bowlerName ||
            (match.recentBalls && match.recentBalls.length > 0) ||
            calcRunRate(
              match.battingTeam === "opponent"
                ? match.opponentScore
                : match.teamScore,
              match.battingTeam === "opponent"
                ? match.opponentOvers
                : match.teamOvers
            )) && (
            <div className="rounded-xl bg-black/45 border border-[#7AC143]/45 px-4 py-3.5 flex flex-col gap-3 text-xs sm:text-sm">
              {(() => {
                const batRoster =
                  match.battingTeam === "opponent"
                    ? match.opponentSquad || []
                    : match.playingSquad || [];
                const bowlRoster =
                  match.battingTeam === "opponent"
                    ? match.playingSquad || []
                    : match.opponentSquad || [];
                const stObj = batRoster.find(
                  (p) => p.playerName === match.strikerName
                );
                const nsObj = batRoster.find(
                  (p) => p.playerName === match.nonStrikerName
                );
                const bwObj = bowlRoster.find(
                  (p) => p.playerName === match.bowlerName
                );
                const crr = calcRunRate(
                  match.battingTeam === "opponent"
                    ? match.opponentScore
                    : match.teamScore,
                  match.battingTeam === "opponent"
                    ? match.opponentOvers
                    : match.teamOvers
                );

                return (
                  <div className="flex flex-col gap-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-white/65">
                        {t("At the Crease", "ক্রিজে")}
                      </span>
                      <div className="flex items-center gap-2">
                        {isFreeHitNext(match.recentBalls) && (
                          <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-[#183800] font-extrabold text-[11px] uppercase tracking-wide animate-pulse">
                            🔥 {t("FREE HIT", "ফ্রি হিট")}
                          </span>
                        )}
                        {crr && (
                          <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-[#ACF771] font-[family-name:var(--font-source-code-pro)] font-bold text-xs">
                            CRR: {crr}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <div className="rounded-xl bg-white/10 border border-white/10 px-3 py-2 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-[#FDE047]">
                            🏏 {t("Striker", "স্ট্রাইকার")}
                          </p>
                          <p className="font-bold text-sm text-white truncate">
                            {match.strikerName
                              ? `${match.strikerName}*`
                              : t("Coming in...", "আসছেন...")}
                          </p>
                        </div>
                        {stObj && (
                          <div className="text-right shrink-0">
                            <p className="font-[family-name:var(--font-source-code-pro)] font-bold text-sm text-[#FDE047]">
                              {stObj.runs ?? 0}({stObj.ballsFaced ?? 0})
                            </p>
                            <p className="text-[10px] text-white/65">
                              SR {calcStrikeRate(stObj.runs, stObj.ballsFaced)}
                            </p>
                          </div>
                        )}
                      </div>

                      <div className="rounded-xl bg-white/10 border border-white/10 px-3 py-2 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-white/60">
                            🏏 {t("Non-Striker", "নন-স্ট্রাইকার")}
                          </p>
                          <p className="font-bold text-sm text-white/90 truncate">
                            {match.nonStrikerName || "—"}
                          </p>
                        </div>
                        {nsObj && (
                          <div className="text-right shrink-0">
                            <p className="font-[family-name:var(--font-source-code-pro)] font-bold text-sm text-white">
                              {nsObj.runs ?? 0}({nsObj.ballsFaced ?? 0})
                            </p>
                            <p className="text-[10px] text-white/65">
                              SR {calcStrikeRate(nsObj.runs, nsObj.ballsFaced)}
                            </p>
                          </div>
                        )}
                      </div>

                      <div className="rounded-xl bg-white/10 border border-white/10 px-3 py-2 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-[#ACF771]">
                            ⚾ {t("Bowler", "বোলার")}
                          </p>
                          <p className="font-bold text-sm text-white truncate">
                            {match.bowlerName || "—"}
                          </p>
                        </div>
                        {bwObj && (
                          <div className="text-right shrink-0">
                            <p className="font-[family-name:var(--font-source-code-pro)] font-bold text-sm text-[#ACF771]">
                              {bwObj.oversBowled || "0.0"}-
                              {bwObj.runsConceded ?? 0}-{bwObj.wickets ?? 0}
                            </p>
                            <p className="text-[10px] text-white/65">
                              ECO {calcEconomy(bwObj.runsConceded, bwObj.oversBowled)}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })()}

              {match.recentBalls &&
                match.recentBalls.length > 0 &&
                (() => {
                  const overs = groupBallsIntoOvers(match.recentBalls);
                  const latestOver = overs[overs.length - 1];
                  const previousOvers = overs.slice(0, -1).reverse();
                  const remainingSlots = Math.max(
                    0,
                    6 - (latestOver?.legalBalls || 0)
                  );
                  return (
                    <div className="flex flex-col gap-2.5 pt-2.5 border-t border-white/10">
                      {latestOver && (
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[11px] uppercase tracking-wider text-[#FDE047] font-bold">
                            {t(
                              `Over ${latestOver.overNumber}:`,
                              `ওভার ${latestOver.overNumber}:`
                            )}
                          </span>
                          {latestOver.balls.map((ball, i) => (
                            <span
                              key={`cur-${i}-${ball}`}
                              className={`min-w-7 h-7 px-2 rounded-full text-[11px] font-bold whitespace-nowrap flex items-center justify-center ${
                                ball === "W" ||
                                ball === "RET" ||
                                ball.startsWith("RO")
                                  ? "bg-red-600 text-white"
                                  : ball === "RETH"
                                  ? "bg-purple-500 text-white"
                                  : ball === "4" || ball === "6"
                                  ? "bg-[#7AC143] text-[#183800]"
                                  : ball.startsWith("WD") || ball.startsWith("NB")
                                  ? "bg-amber-400 text-[#183800]"
                                  : ball.startsWith("B+")
                                  ? "bg-sky-400 text-[#082032]"
                                  : "bg-white/20 text-white"
                              }`}
                            >
                              {ball === "0" ? "•" : ball}
                            </span>
                          ))}
                          {Array.from({ length: remainingSlots }).map((_, idx) => (
                            <span
                              key={`rem-${idx}`}
                              className="w-7 h-7 rounded-full border border-dashed border-white/40"
                            />
                          ))}
                          <span className="ml-auto text-xs font-semibold text-white/90 font-[family-name:var(--font-source-code-pro)]">
                            {latestOver.runs} {t("runs", "রান")}
                            {latestOver.wickets > 0
                              ? ` • ${latestOver.wickets}W`
                              : ""}
                          </span>
                        </div>
                      )}

                      {previousOvers.length > 0 && (
                        <div className="flex flex-col gap-1.5 pt-1.5 border-t border-white/10">
                          <span className="text-[11px] uppercase tracking-wider text-white/65 font-bold">
                            {t(
                              `Over by Over (${previousOvers.length} Completed)`,
                              `ওভার অনুযায়ী (${previousOvers.length} ওভার সম্পন্ন)`
                            )}
                          </span>
                          <div className="flex items-stretch gap-2 overflow-x-auto pb-1.5">
                            {previousOvers.map((ov) => (
                              <div
                                key={`ov-${ov.overNumber}`}
                                className="shrink-0 rounded-xl bg-white/10 border border-white/15 px-3 py-2 flex flex-col gap-1.5 min-w-[140px]"
                              >
                                <div className="flex items-center justify-between gap-2 text-[11px]">
                                  <span className="font-bold text-[#ACF771]">
                                    Ov {ov.overNumber}
                                  </span>
                                  <span className="font-[family-name:var(--font-source-code-pro)] font-bold text-[#FDE047]">
                                    {ov.runs}
                                    {ov.wickets > 0 ? `/${ov.wickets}W` : "R"}
                                  </span>
                                </div>
                                <div className="flex items-center gap-1">
                                  {ov.balls.map((b, bi) => (
                                    <span
                                      key={`ov-${ov.overNumber}-b-${bi}`}
                                      className={`min-w-5 h-5 px-1 rounded-full text-[10px] font-bold flex items-center justify-center ${
                                        b === "W" ||
                                        b === "RET" ||
                                        b.startsWith("RO")
                                          ? "bg-red-600 text-white"
                                          : b === "4" || b === "6"
                                          ? "bg-[#7AC143] text-[#183800]"
                                          : b.startsWith("WD") ||
                                            b.startsWith("NB")
                                          ? "bg-amber-400 text-[#183800]"
                                          : b.startsWith("B+")
                                          ? "bg-sky-400 text-[#082032]"
                                          : "bg-white/15 text-white"
                                      }`}
                                    >
                                      {b === "0" ? "•" : b}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })()}
            </div>
          )}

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

      {/* Man of the Match Spotlight + Key Performers */}
      {(() => {
        const motm = computeManOfTheMatch(match);
        const topHomeBat = [...squad].sort((a, b) => (b.runs || 0) - (a.runs || 0))[0];
        const topOppBat = [...oppSquad].sort((a, b) => (b.runs || 0) - (a.runs || 0))[0];
        const topHomeBowl = [...squad].sort((a, b) => (b.wickets || 0) - (a.wickets || 0) || (a.runsConceded || 0) - (b.runsConceded || 0))[0];
        const topOppBowl = [...oppSquad].sort((a, b) => (b.wickets || 0) - (a.wickets || 0) || (a.runsConceded || 0) - (b.runsConceded || 0))[0];
        const hasPerformers =
          (topHomeBat && (topHomeBat.runs || 0) > 0) ||
          (topOppBat && (topOppBat.runs || 0) > 0);

        if (!motm && !hasPerformers) return null;

        return (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {motm && (
              <div className="lg:col-span-5 rounded-2xl bg-gradient-to-br from-[#0B3502] via-[#124508] to-[#081A10] border-2 border-[#FACC15]/70 p-4 sm:p-5 text-white shadow-lg flex items-center justify-between gap-3">
                <div className="flex flex-col gap-1 min-w-0">
                  <span className="inline-flex items-center gap-1.5 self-start px-2.5 py-0.5 rounded-full bg-[#FACC15] text-[#183800] text-[10px] font-black uppercase tracking-wider">
                    🏆{" "}
                    {match.status === "completed"
                      ? t("Man of the Match", "ম্যান অব দ্য ম্যাচ")
                      : t("Current MVP Leader", "বর্তমান সেরা খেলোয়াড়")}
                  </span>
                  {motm.team === "pragati" ? (
                    <Link
                      href={`/players/${getPlayerSlug(motm.playerName, motm.playerId)}`}
                      className="font-[family-name:var(--font-barlow-condensed)] font-extrabold uppercase text-2xl sm:text-3xl text-[#FDE047] hover:underline truncate mt-1"
                    >
                      #{motm.jerseyNumber} {motm.playerName}
                    </Link>
                  ) : (
                    <p className="font-[family-name:var(--font-barlow-condensed)] font-extrabold uppercase text-2xl sm:text-3xl text-[#FDE047] truncate mt-1">
                      {motm.playerName}
                    </p>
                  )}
                  <p className="text-xs text-[#D6E2CB] font-medium">
                    {motm.teamName} • {t(motm.summary, motm.summaryBn)}
                  </p>
                </div>
                <div className="shrink-0 text-center rounded-xl bg-black/35 border border-[#FACC15]/40 px-3 py-2">
                  <p className="text-[10px] font-bold uppercase text-white/70">
                    MVP
                  </p>
                  <p className="font-[family-name:var(--font-barlow-condensed)] font-black text-2xl text-[#ACF771] leading-none">
                    {motm.points}
                  </p>
                </div>
              </div>
            )}

            {hasPerformers && (
              <div
                className={`${
                  motm ? "lg:col-span-7" : "lg:col-span-12"
                } rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 grid grid-cols-1 sm:grid-cols-2 gap-3`}
              >
                <div className="rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] p-3 flex flex-col gap-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#387200] dark:text-[#91DA59]">
                    {t("Pragati Top Performers", "প্রগতির সেরা পারফর্মার")}
                  </span>
                  <p className="text-xs font-bold text-[var(--text-primary)] truncate">
                    🏏{" "}
                    {topHomeBat && (topHomeBat.runs || 0) > 0
                      ? `${topHomeBat.playerName} — ${topHomeBat.runs}(${topHomeBat.ballsFaced || 0})`
                      : "—"}
                  </p>
                  <p className="text-xs font-semibold text-[var(--text-secondary)] truncate">
                    ⚾{" "}
                    {topHomeBowl &&
                    ((topHomeBowl.wickets || 0) > 0 ||
                      (topHomeBowl.oversBowled || "") !== "")
                      ? `${topHomeBowl.playerName} — ${topHomeBowl.wickets || 0}W/${topHomeBowl.runsConceded || 0}R (${topHomeBowl.oversBowled || "0.0"})`
                      : "—"}
                  </p>
                </div>

                <div className="rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] p-3 flex flex-col gap-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    {t(
                      `${match.opponent} Top Performers`,
                      `${match.opponent} সেরা পারফর্মার`
                    )}
                  </span>
                  <p className="text-xs font-bold text-[var(--text-primary)] truncate">
                    🏏{" "}
                    {topOppBat && (topOppBat.runs || 0) > 0
                      ? `${topOppBat.playerName} — ${topOppBat.runs}(${topOppBat.ballsFaced || 0})`
                      : "—"}
                  </p>
                  <p className="text-xs font-semibold text-[var(--text-secondary)] truncate">
                    ⚾{" "}
                    {topOppBowl &&
                    ((topOppBowl.wickets || 0) > 0 ||
                      (topOppBowl.oversBowled || "") !== "")
                      ? `${topOppBowl.playerName} — ${topOppBowl.wickets || 0}W/${topOppBowl.runsConceded || 0}R (${topOppBowl.oversBowled || "0.0"})`
                      : "—"}
                  </p>
                </div>
              </div>
            )}
          </div>
        );
      })()}

      {/* Cricbuzz Tabs: Pragati Innings | Opponent Innings | Playing XI */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-2xl sm:rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] self-start max-w-full">
        <button
          type="button"
          onClick={() => setTab("pragati")}
          className={`px-3.5 sm:px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
            tab === "pragati"
              ? "bg-[#135604] text-white"
              : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          }`}
        >
          {t("Pragati", "প্রগতি")}
          {match.teamScore ? ` (${match.teamScore})` : ""}
        </button>
        <button
          type="button"
          onClick={() => setTab("opponent")}
          className={`px-3.5 sm:px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
            tab === "opponent"
              ? "bg-[#135604] text-white"
              : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          }`}
        >
          {t(match.opponent, match.opponentBn || match.opponent)}
          {match.opponentScore ? ` (${match.opponentScore})` : ""}
        </button>
        <button
          type="button"
          onClick={() => setTab("squad")}
          className={`px-3.5 sm:px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
            tab === "squad"
              ? "bg-[#135604] text-white"
              : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          }`}
        >
          {t(`Playing XI (${squad.length})`, `একাদশ (${squad.length})`)}
        </button>
      </div>

      {tab === "pragati"
        ? renderInningsScorecard({
            teamName: t("Pragati Jubo Gosthi", "প্রগতি যুব গোষ্ঠী"),
            playersList: squad,
            teamScoreText: match.teamScore,
            teamOversText: match.teamOvers,
            extras: match.teamExtras,
            isHomeTeam: true,
            bowlingSourceList: oppSquad,
            bowlingTeamName: t(match.opponent, match.opponentBn || match.opponent),
          })
        : tab === "opponent"
        ? renderInningsScorecard({
            teamName: t(match.opponent, match.opponentBn || match.opponent),
            playersList: oppSquad,
            teamScoreText: match.opponentScore,
            teamOversText: match.opponentOvers,
            extras: match.opponentExtras,
            isHomeTeam: false,
            bowlingSourceList: squad,
            bowlingTeamName: t("Pragati Jubo Gosthi", "প্রগতি যুব গোষ্ঠী"),
          })
        : (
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

      {/* Team Match Analysis (Both Teams — Public Match Details) */}
      {isCricket && (squad.length > 0 || oppSquad.length > 0) && (() => {
        const homeAnalysis = computeTeamAnalysis(
          squad,
          oppSquad,
          match.teamScore,
          match.teamOvers,
          match.teamExtras
        );
        const oppAnalysis = computeTeamAnalysis(
          oppSquad,
          squad,
          match.opponentScore,
          match.opponentOvers,
          match.opponentExtras
        );
        const teams = [
          {
            name: t("Pragati Jubo Gosthi", "প্রগতি যুব গোষ্ঠী"),
            data: homeAnalysis,
            isHome: true,
          },
          {
            name: t(match.opponent, match.opponentBn || match.opponent),
            data: oppAnalysis,
            isHome: false,
          },
        ];

        return (
          <section className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-sm p-5 sm:p-6 flex flex-col gap-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#387200] dark:text-[#91DA59]">
                  {t("Team Match Analysis", "টিম ম্যাচ বিশ্লেষণ")}
                </p>
                <h3 className="font-[family-name:var(--font-barlow-condensed)] font-extrabold uppercase tracking-wide text-xl sm:text-2xl text-[var(--text-primary)]">
                  {t(
                    "Team Comparison & What Each Team Needs",
                    "দুই দলের তুলনা ও কৌশলগত বিশ্লেষণ"
                  )}
                </h3>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {teams.map((tm) => {
                const a = tm.data;
                const bPct =
                  a.totalRuns > 0
                    ? Math.round((a.boundaryRuns / a.totalRuns) * 100)
                    : 0;
                const rPct =
                  a.totalRuns > 0
                    ? Math.round((a.runningRuns / a.totalRuns) * 100)
                    : 0;
                const ePct = Math.max(0, 100 - bPct - rPct);

                return (
                  <div
                    key={tm.name}
                    className="rounded-2xl overflow-hidden bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] flex flex-col"
                  >
                    <div className="bg-gradient-to-r from-[#0B3502] to-[#142619] px-4 py-3 flex items-center justify-between gap-2 text-white">
                      <span className="font-[family-name:var(--font-barlow-condensed)] font-bold uppercase text-lg tracking-wide">
                        {tm.name}
                      </span>
                      <span className="font-[family-name:var(--font-source-code-pro)] font-bold text-sm text-[#FDE047] tabular-nums">
                        {a.totalRuns}/{a.wicketsLost} • CRR{" "}
                        {a.runRate.toFixed(2)}
                      </span>
                    </div>

                    <div className="p-4 flex flex-col gap-3.5">
                      {a.totalRuns === 0 && a.ballsFaced === 0 ? (
                        <div className="rounded-xl bg-[var(--bg-surface)] border border-dashed border-[var(--border-subtle)] p-4 text-center text-xs text-[var(--text-muted)]">
                          {t(
                            "Innings not started yet — batting analysis will appear live once they bat.",
                            "ইনিংস এখনও শুরু হয়নি — ব্যাটিং শুরু হলেই লাইভ বিশ্লেষণ দেখা যাবে।"
                          )}
                        </div>
                      ) : (
                        <>
                          {/* Run Breakdown Bar */}
                          <div className="flex flex-col gap-1.5">
                            <div className="h-3 w-full rounded-full overflow-hidden bg-black/10 flex">
                              <div
                                style={{ width: `${bPct}%` }}
                                className="bg-[#135604]"
                                title={`Boundaries: ${a.boundaryRuns}`}
                              />
                              <div
                                style={{ width: `${rPct}%` }}
                                className="bg-[#FACC15]"
                                title={`Running (1s/2s/3s): ${a.runningRuns}`}
                              />
                              <div
                                style={{ width: `${ePct}%` }}
                                className="bg-amber-500"
                                title={`Extras: ${a.extras}`}
                              />
                            </div>
                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
                              <span>
                                🟩 {t("Boundaries", "বাউন্ডারি")}:{" "}
                                <strong className="text-[var(--text-primary)]">
                                  {a.boundaryRuns}
                                </strong>{" "}
                                ({a.fours}×4, {a.sixes}×6)
                              </span>
                              <span>
                                🟨 {t("Running", "দৌড়ে রান")}:{" "}
                                <strong className="text-[var(--text-primary)]">
                                  {a.runningRuns}
                                </strong>
                              </span>
                              <span>
                                🟧 {t("Extras", "অতিরিক্ত")}:{" "}
                                <strong className="text-[var(--text-primary)]">
                                  {a.extras}
                                </strong>
                              </span>
                            </div>
                          </div>

                          <div className="grid grid-cols-3 gap-2 text-center">
                            <div className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2.5">
                              <p className="text-[10px] font-bold uppercase text-[var(--text-muted)]">
                                {t("Boundary %", "বাউন্ডারি %")}
                              </p>
                              <p className="font-extrabold text-base text-[var(--text-primary)] tabular-nums mt-0.5">
                                {a.boundaryPct}%
                              </p>
                            </div>
                            <div className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2.5">
                              <p className="text-[10px] font-bold uppercase text-[var(--text-muted)]">
                                {t("Dot Ball %", "ডট বল %")}
                              </p>
                              <p className="font-extrabold text-base text-[var(--text-primary)] tabular-nums mt-0.5">
                                {a.dotPct}%
                              </p>
                            </div>
                            <div className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2.5 flex flex-col justify-center">
                              <p className="text-[10px] font-bold uppercase text-[var(--text-muted)]">
                                {t("Top Scorer", "সর্বোচ্চ রান")}
                              </p>
                              <p className="font-bold text-xs text-[var(--text-primary)] leading-snug mt-0.5">
                                {a.topScorer
                                  ? `${a.topScorer.name} (${a.topScorer.runs})`
                                  : "—"}
                              </p>
                            </div>
                          </div>
                        </>
                      )}

                      {a.insights.length > 0 && (
                        <ul className="flex flex-col gap-2 text-xs">
                          {a.insights.map((ins, idx) => (
                            <li
                              key={idx}
                              className={`px-3 py-2.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] border-l-4 text-[var(--text-primary)] font-medium leading-relaxed ${
                                ins.type === "good"
                                  ? "border-l-[#135604]"
                                  : ins.type === "warn"
                                  ? "border-l-amber-500"
                                  : "border-l-sky-600"
                              }`}
                            >
                              {ins.type === "good"
                                ? "✅ "
                                : ins.type === "warn"
                                ? "⚠️ "
                                : "🎯 "}
                              {t(ins.text, ins.textBn)}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })()}
    </div>
  );
}
