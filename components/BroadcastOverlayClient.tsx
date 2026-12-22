"use client";

import { useEffect, useState } from "react";
import type { Match } from "@/lib/types";
import {
  computeChaseSummary,
  groupBallsIntoOvers,
  isFreeHitNext,
} from "@/lib/overUtils";
import TeamLogo from "./TeamLogo";

export default function BroadcastOverlayClient({
  initialMatch,
}: {
  initialMatch: Match;
}) {
  const [match, setMatch] = useState<Match>(initialMatch);

  useEffect(() => {
    if (!match._id) return;
    const timer = setInterval(async () => {
      try {
        const res = await fetch(`/api/matches/${match._id}`);
        if (res.ok) {
          const data = await res.json();
          if (data.match) setMatch(data.match);
        }
      } catch {
        // Ignore transient network errors
      }
    }, 3000);
    return () => clearInterval(timer);
  }, [match._id]);

  const isOppBatting = match.battingTeam === "opponent";
  const batSquad = isOppBatting
    ? match.opponentSquad || []
    : match.playingSquad || [];
  const bowlSquad = isOppBatting
    ? match.playingSquad || []
    : match.opponentSquad || [];
  const stObj = batSquad.find((p) => p.playerName === match.strikerName);
  const nsObj = batSquad.find((p) => p.playerName === match.nonStrikerName);
  const bwObj = bowlSquad.find((p) => p.playerName === match.bowlerName);

  const overs = groupBallsIntoOvers(match.recentBalls || []);
  const latestOver = overs[overs.length - 1];
  const freeHit = isFreeHitNext(match.recentBalls);
  const chase = match.sport === "Cricket" ? computeChaseSummary(match) : null;

  return (
    <div className="fixed inset-x-0 bottom-0 p-3 sm:p-5 pointer-events-none bg-transparent">
      <div className="max-w-5xl mx-auto rounded-2xl overflow-hidden bg-gradient-to-r from-[#06220A]/95 via-[#0E3912]/95 to-[#081A10]/95 border-2 border-[#7AC143]/80 shadow-2xl text-white">
        <div className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
          {/* Team & Score */}
          <div className="flex items-center gap-3">
            <TeamLogo
              name={isOppBatting ? match.opponent : "Pragati Jubo Gosthi"}
              logoUrl={isOppBatting ? match.opponentLogoUrl : undefined}
              isHome={!isOppBatting}
              size="sm"
            />
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="font-[family-name:var(--font-barlow-condensed)] font-extrabold uppercase text-base sm:text-lg tracking-wide text-white">
                  {isOppBatting ? match.opponent : "Pragati Jubo Gosthi"}
                </span>
                <span className="px-1.5 py-0.5 rounded bg-red-600 text-[9px] font-bold uppercase tracking-wider">
                  LIVE
                </span>
                {freeHit && (
                  <span className="px-1.5 py-0.5 rounded bg-amber-400 text-[#183800] text-[9px] font-extrabold uppercase">
                    🔥 FREE HIT
                  </span>
                )}
              </div>
              <span className="text-[11px] text-white/70">
                vs {isOppBatting ? "Pragati Jubo Gosthi" : match.opponent}
                {chase?.isSecondInnings && chase.headline
                  ? ` • ${chase.headline}`
                  : match.liveNote
                  ? ` • ${match.liveNote}`
                  : ""}
              </span>
            </div>

            <div className="pl-3 ml-1 border-l border-white/20 flex items-baseline gap-1.5">
              <span className="font-[family-name:var(--font-barlow-condensed)] font-black text-2xl sm:text-3xl leading-none text-[#FDE047] tabular-nums">
                {(isOppBatting ? match.opponentScore : match.teamScore) || "0/0"}
              </span>
              <span className="font-[family-name:var(--font-source-code-pro)] text-xs font-semibold text-white/80 tabular-nums">
                ({(isOppBatting ? match.opponentOvers : match.teamOvers) || "0.0 Ov"})
              </span>
            </div>
          </div>

          {/* Striker / Non-Striker / Bowler */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
            {match.strikerName && (
              <span className="font-bold text-[#ACF771]">
                🏏 {match.strikerName}*{" "}
                <span className="text-white font-[family-name:var(--font-source-code-pro)]">
                  {stObj ? `${stObj.runs ?? 0}(${stObj.ballsFaced ?? 0})` : ""}
                </span>
              </span>
            )}
            {match.nonStrikerName && (
              <span className="text-white/85">
                {match.nonStrikerName}{" "}
                <span className="text-white/70 font-[family-name:var(--font-source-code-pro)]">
                  {nsObj ? `${nsObj.runs ?? 0}(${nsObj.ballsFaced ?? 0})` : ""}
                </span>
              </span>
            )}
            {match.bowlerName && (
              <span className="text-amber-300 font-semibold">
                ⚾ {match.bowlerName}{" "}
                <span className="text-white/80 font-[family-name:var(--font-source-code-pro)]">
                  {bwObj
                    ? `${bwObj.oversBowled || "0.0"}-${bwObj.runsConceded ?? 0}-${bwObj.wickets ?? 0}`
                    : ""}
                </span>
              </span>
            )}
          </div>

          {/* Current Over Pills */}
          {latestOver && (
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-bold uppercase text-[#FDE047]">
                Ov {latestOver.overNumber}:
              </span>
              {latestOver.balls.map((b, i) => (
                <span
                  key={`ovb-${i}-${b}`}
                  className={`min-w-6 h-6 px-1.5 rounded-full text-[10px] font-bold flex items-center justify-center ${
                    b === "W" || b === "RET" || b.startsWith("RO")
                      ? "bg-red-600 text-white"
                      : b === "4" || b === "6"
                      ? "bg-[#7AC143] text-[#183800]"
                      : b.startsWith("WD") || b.startsWith("NB")
                      ? "bg-amber-400 text-[#183800]"
                      : "bg-white/20 text-white"
                  }`}
                >
                  {b === "0" ? "•" : b}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
