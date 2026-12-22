"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { MapPin } from "lucide-react";
import type { Match } from "@/lib/types";
import CountdownTimer from "./CountdownTimer";
import TeamLogo from "./TeamLogo";
import { useLanguage } from "./LanguageProvider";
import { computeChaseSummary } from "@/lib/overUtils";

function pickHeroMatch(matches: Match[]): Match | undefined {
  const live = matches.find((m) => m.status === "live");
  if (live) return live;
  const upcoming = matches
    .filter((m) => m.status === "upcoming")
    .sort(
      (a, b) =>
        new Date(a.matchDate).getTime() - new Date(b.matchDate).getTime()
    );
  return upcoming[0];
}

export default function HeroMatchCard({
  initialMatch,
}: {
  initialMatch: Match;
}) {
  const { t } = useLanguage();
  const [nextMatch, setNextMatch] = useState<Match>(initialMatch);

  useEffect(() => {
    const intervalMs = nextMatch.status === "live" ? 4000 : 15000;
    const timer = setInterval(async () => {
      if (document.visibilityState !== "visible") return;
      try {
        const res = await fetch("/api/matches");
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.matches)) {
            const picked = pickHeroMatch(data.matches);
            if (picked) setNextMatch(picked);
          }
        }
      } catch {
        // Ignore transient network errors
      }
    }, intervalMs);
    return () => clearInterval(timer);
  }, [nextMatch.status]);

  return (
    <div className="pjg-card-glow rounded-3xl bg-[#22272A]/95 border border-[#FACC15]/45 p-6 shadow-2xl flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        {nextMatch.status === "live" ? (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-red-600 text-white">
            <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
            {t("LIVE MATCH", "সরাসরি লাইভ")}
          </span>
        ) : (
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#7AC143] text-[#183800]">
            {t("Next Match", "পরবর্তী খেলা")}
          </span>
        )}
        <span className="font-[family-name:var(--font-source-code-pro)] text-xs text-[#A8F08E]">
          {nextMatch.sport}
        </span>
      </div>

      <div>
        <p className="text-xs uppercase tracking-wider text-[#C1C9B8]">
          {t(nextMatch.title, nextMatch.titleBn || nextMatch.title)}
        </p>
        <div className="pjg-vs-wave relative overflow-hidden mt-2.5 grid grid-cols-[1fr_auto_1fr] items-center gap-2.5 rounded-2xl bg-gradient-to-br from-[#07260D] via-[#0B3314] to-[#081E12] border border-[#4ADE80]/55 p-3.5 shadow-lg">
          <div className="relative z-10 flex flex-col items-center text-center gap-1.5 min-w-0">
            <TeamLogo name="Pragati Jubo Gosthi" isHome size="md" />
            <span className="font-[family-name:var(--font-barlow-condensed)] font-bold uppercase text-base sm:text-lg leading-tight text-white line-clamp-2">
              {t("Pragati Jubo Gosthi", "প্রগতি যুব গোষ্ঠী")}
            </span>
          </div>

          <span className="relative z-10 w-10 h-10 rounded-full bg-[#135604] text-white font-sans font-black text-sm sm:text-base tracking-wider flex items-center justify-center shrink-0 border-2 border-[#7AC143] shadow-[0_0_16px_rgba(122,193,67,0.5)]">
            VS
          </span>

          <div className="relative z-10 flex flex-col items-center text-center gap-1.5 min-w-0">
            <TeamLogo
              name={nextMatch.opponent}
              logoUrl={nextMatch.opponentLogoUrl}
              size="md"
            />
            <span className="font-[family-name:var(--font-barlow-condensed)] font-bold uppercase text-base sm:text-lg leading-tight text-white line-clamp-2">
              {t(nextMatch.opponent, nextMatch.opponentBn || nextMatch.opponent)}
            </span>
          </div>
        </div>
        <p className="text-xs text-[#C1C9B8] mt-1 flex items-center gap-1.5">
          <MapPin className="w-3.5 h-3.5 text-[#7AC143]" />
          {nextMatch.venue}
        </p>
      </div>

      {nextMatch.status === "live" ? (
        <div className="rounded-2xl bg-black/45 border border-[#7AC143]/35 p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-sm sm:text-base font-bold text-white truncate">
                {t("Pragati Jubo Gosthi", "প্রগতি যুব গোষ্ঠী")}
              </span>
              {nextMatch.battingTeam !== "opponent" && (
                <span className="px-1.5 py-0.5 rounded text-[10px] font-bold uppercase bg-[#135604] text-[#ACF771] shrink-0">
                  🏏 {t("Bat", "ব্যাটিং")}
                </span>
              )}
            </div>
            <div className="flex items-baseline gap-1.5 shrink-0">
              <span className="font-[family-name:var(--font-barlow-condensed)] font-black text-2xl sm:text-3xl leading-none text-[#FDE047] tabular-nums">
                {nextMatch.teamScore || "0/0"}
              </span>
              {nextMatch.teamOvers && (
                <span className="font-[family-name:var(--font-source-code-pro)] text-xs sm:text-sm font-semibold text-white/75 tabular-nums">
                  ({nextMatch.teamOvers})
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 pt-2 border-t border-white/10">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-sm sm:text-base font-bold text-white/90 truncate">
                {t(nextMatch.opponent, nextMatch.opponentBn || nextMatch.opponent)}
              </span>
              {nextMatch.battingTeam === "opponent" && (
                <span className="px-1.5 py-0.5 rounded text-[10px] font-bold uppercase bg-[#135604] text-[#ACF771] shrink-0">
                  🏏 {t("Bat", "ব্যাটিং")}
                </span>
              )}
            </div>
            <div className="flex items-baseline gap-1.5 shrink-0">
              <span className="font-[family-name:var(--font-barlow-condensed)] font-black text-2xl sm:text-3xl leading-none text-white tabular-nums">
                {nextMatch.opponentScore || "0/0"}
              </span>
              {nextMatch.opponentOvers && (
                <span className="font-[family-name:var(--font-source-code-pro)] text-xs sm:text-sm font-semibold text-white/70 tabular-nums">
                  ({nextMatch.opponentOvers})
                </span>
              )}
            </div>
          </div>

          {(() => {
            const chase =
              nextMatch.sport === "Cricket"
                ? computeChaseSummary(nextMatch)
                : null;
            if (!chase?.isSecondInnings || !chase.headline) return null;
            return (
              <div className="rounded-xl bg-[#FACC15]/15 border border-[#FACC15]/45 px-3 py-2 text-xs font-bold text-[#FDE047]">
                🎯 {t(chase.headline, chase.headlineBn)}
              </div>
            );
          })()}

          {(nextMatch.strikerName || nextMatch.bowlerName || nextMatch.liveNote) && (
            <div className="pt-2 border-t border-white/10 flex flex-col gap-1 text-xs">
              {(nextMatch.strikerName || nextMatch.bowlerName) && (
                <div className="flex flex-wrap items-center justify-between gap-2 text-white/85">
                  {nextMatch.strikerName && (
                    <span className="font-semibold text-[#ACF771]">
                      🏏 {nextMatch.strikerName}*
                      {nextMatch.nonStrikerName ? ` • ${nextMatch.nonStrikerName}` : ""}
                    </span>
                  )}
                  {nextMatch.bowlerName && (
                    <span className="text-white/75">⚾ {nextMatch.bowlerName}</span>
                  )}
                </div>
              )}
              {nextMatch.liveNote && (
                <p className="text-xs font-medium text-[#FDE047]">
                  {nextMatch.liveNote}
                </p>
              )}
            </div>
          )}
        </div>
      ) : (
        <CountdownTimer
          targetIso={nextMatch.matchDate}
          label="Match Starts In"
          labelBn="খেলা শুরু হতে বাকি"
        />
      )}

      {nextMatch._id && (
        <Link
          href={`/matches/${nextMatch._id}`}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-bold bg-[#7AC143] text-[#183800] hover:bg-[#ACF771] transition-colors"
        >
          {t(
            nextMatch.status === "live"
              ? nextMatch.liveStreamUrl
                ? "📺 Watch Live Video + Score →"
                : "Watch Live Scorecard →"
              : "View Match Center →",
            nextMatch.status === "live"
              ? nextMatch.liveStreamUrl
                ? "📺 লাইভ ভিডিও ও স্কোর দেখুন →"
                : "লাইভ স্কোরকার্ড দেখুন →"
              : "ম্যাচের বিস্তারিত দেখুন →"
          )}
        </Link>
      )}
    </div>
  );
}
