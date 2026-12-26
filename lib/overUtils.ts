import type { Match } from "./types";

export interface ChaseSummary {
  isSecondInnings: boolean;
  target: number;
  firstInningsRuns: number;
  chasingRuns: number;
  chasingWickets: number;
  runsNeeded: number;
  ballsBowled: number;
  ballsRemaining: number | null;
  rrr: number | null;
  oversComplete: boolean;
  chaseWon: boolean;
  isTied: boolean;
  defendingWon: boolean;
  headline: string;
  headlineBn: string;
  autoResultBadge: string;
}

export function oversToBalls(oversStr?: string): number {
  if (!oversStr) return 0;
  const clean = oversStr.replace(/[^\d.]/g, "");
  const [wStr, bStr] = clean.split(".");
  const whole = Number.parseInt(wStr || "0", 10) || 0;
  const balls = Number.parseInt(bStr || "0", 10) || 0;
  return whole * 6 + Math.min(5, Math.max(0, balls));
}

export function computeChaseSummary(match: Partial<Match>): ChaseSummary | null {
  const [tR, tW] = (match.teamScore || "").split("/");
  const [oR, oW] = (match.opponentScore || "").split("/");
  const teamRuns = Number.parseInt(tR || "0", 10) || 0;
  const teamWkts = Number.parseInt(tW || "0", 10) || 0;
  const oppRuns = Number.parseInt(oR || "0", 10) || 0;
  const oppWkts = Number.parseInt(oW || "0", 10) || 0;

  const teamBalls = oversToBalls(match.teamOvers);
  const oppBalls = oversToBalls(match.opponentOvers);
  const totalOvers = Number(match.totalOvers) || 0;
  const maxBalls = totalOvers > 0 ? totalOvers * 6 : 0;

  const isOppBatting = match.battingTeam === "opponent";
  const firstInningsDone = isOppBatting
    ? teamRuns > 0 || teamBalls > 0 || teamWkts > 0
    : oppRuns > 0 || oppBalls > 0 || oppWkts > 0;

  if (!firstInningsDone) {
    const curBalls = isOppBatting ? oppBalls : teamBalls;
    const curRuns = isOppBatting ? oppRuns : teamRuns;
    const curWkts = isOppBatting ? oppWkts : teamWkts;
    const curSquadLen = isOppBatting
      ? match.opponentSquad?.length || 0
      : match.playingSquad?.length || 0;
    const curMaxWkts = curSquadLen >= 2 ? curSquadLen - 1 : 10;
    const oversComplete = maxBalls > 0 && curBalls >= maxBalls;
    const allOut = curWkts >= curMaxWkts && curRuns > 0;
    const inningsBreak = oversComplete || allOut;
    const nextTeam = isOppBatting
      ? "Pragati Jubo Gosthi"
      : match.opponent || "Opponent";
    const breakTarget = curRuns + 1;

    return {
      isSecondInnings: false,
      target: inningsBreak ? breakTarget : 0,
      firstInningsRuns: inningsBreak ? curRuns : 0,
      chasingRuns: curRuns,
      chasingWickets: curWkts,
      runsNeeded: 0,
      ballsBowled: curBalls,
      ballsRemaining: maxBalls > 0 ? Math.max(0, maxBalls - curBalls) : null,
      rrr: null,
      oversComplete,
      chaseWon: false,
      isTied: false,
      defendingWon: false,
      headline: inningsBreak
        ? `Innings Break • Target ${breakTarget} (${nextTeam} need ${breakTarget} runs${totalOvers > 0 ? ` in ${totalOvers} overs` : ""})`
        : "",
      headlineBn: inningsBreak
        ? `ইনিংস বিরতি • টার্গেট ${breakTarget} (${nextTeam}-এর ${totalOvers > 0 ? `${totalOvers} ওভারে ` : ""}${breakTarget} রান প্রয়োজন)`
        : "",
      autoResultBadge: "",
    };
  }

  const firstInningsRuns = isOppBatting ? teamRuns : oppRuns;
  const target = firstInningsRuns + 1;
  const chasingRuns = isOppBatting ? oppRuns : teamRuns;
  const chasingWickets = isOppBatting ? oppWkts : teamWkts;
  const chasingBalls = isOppBatting ? oppBalls : teamBalls;
  const chasingTeamName = isOppBatting
    ? match.opponent || "Opponent"
    : "Pragati Jubo Gosthi";
  const defendingTeamName = isOppBatting
    ? "Pragati Jubo Gosthi"
    : match.opponent || "Opponent";

  const chasingSquadLen = isOppBatting
    ? match.opponentSquad?.length || 0
    : match.playingSquad?.length || 0;
  const maxWickets = chasingSquadLen >= 2 ? chasingSquadLen - 1 : 10;

  const runsNeeded = Math.max(0, target - chasingRuns);
  const ballsRemaining =
    maxBalls > 0 ? Math.max(0, maxBalls - chasingBalls) : null;
  const oversComplete = maxBalls > 0 && chasingBalls >= maxBalls;
  const rrr =
    ballsRemaining !== null && ballsRemaining > 0
      ? runsNeeded / (ballsRemaining / 6)
      : null;

  const chaseWon = chasingRuns >= target;
  const inningsEnded = oversComplete || chasingWickets >= maxWickets;
  const isTied = !chaseWon && inningsEnded && chasingRuns === firstInningsRuns;
  const defendingWon =
    !chaseWon && inningsEnded && chasingRuns < firstInningsRuns;

  let headline = "";
  let headlineBn = "";
  let autoResultBadge = "";

  if (chaseWon) {
    const wktsLeft = Math.max(1, maxWickets - chasingWickets);
    headline = `${chasingTeamName} won by ${wktsLeft} wicket${wktsLeft > 1 ? "s" : ""}!`;
    headlineBn = `${chasingTeamName} ${wktsLeft} উইকেটে জয়ী!`;
    autoResultBadge = `Won by ${wktsLeft} Wicket${wktsLeft > 1 ? "s" : ""}`;
  } else if (isTied) {
    headline = "Match Tied!";
    headlineBn = "ম্যাচ টাই হয়েছে!";
    autoResultBadge = "Match Tied";
  } else if (defendingWon) {
    const margin = firstInningsRuns - chasingRuns;
    headline = `${defendingTeamName} won by ${margin} run${margin > 1 ? "s" : ""}!`;
    headlineBn = `${defendingTeamName} ${margin} রানে জয়ী!`;
    autoResultBadge = `Won by ${margin} Run${margin > 1 ? "s" : ""}`;
  } else if (ballsRemaining !== null) {
    const rrrStr = rrr !== null ? ` • RRR: ${rrr.toFixed(2)}` : "";
    headline = `Target ${target} • ${chasingTeamName} need ${runsNeeded} runs in ${ballsRemaining} balls${rrrStr}`;
    headlineBn = `টার্গেট ${target} • ${chasingTeamName}-এর জয়ের জন্য ${ballsRemaining} বলে ${runsNeeded} রান প্রয়োজন${rrrStr}`;
  } else {
    headline = `Target ${target} • ${chasingTeamName} need ${runsNeeded} more runs`;
    headlineBn = `টার্গেট ${target} • ${chasingTeamName}-এর আরও ${runsNeeded} রান প্রয়োজন`;
  }

  return {
    isSecondInnings: true,
    target,
    firstInningsRuns,
    chasingRuns,
    chasingWickets,
    runsNeeded,
    ballsBowled: chasingBalls,
    ballsRemaining,
    rrr,
    oversComplete,
    chaseWon,
    isTied,
    defendingWon,
    headline,
    headlineBn,
    autoResultBadge,
  };
}

export interface MatchOutcome {
  outcome: "win" | "loss" | "draw" | "unknown";
  badge: string;
  badgeBn: string;
}

export function computeMatchOutcome(match: Partial<Match>): MatchOutcome {
  const [tR, tW] = (match.teamScore || "").split("/");
  const [oR, oW] = (match.opponentScore || "").split("/");
  const teamRuns = Number.parseInt(tR || "0", 10) || 0;
  const teamWkts = Number.parseInt(tW || "0", 10) || 0;
  const oppRuns = Number.parseInt(oR || "0", 10) || 0;
  const oppWkts = Number.parseInt(oW || "0", 10) || 0;
  const oppName = match.opponent || "Opponent";

  const existing = (match.resultBadge || "").trim();
  if (existing) {
    const lower = existing.toLowerCase();
    if (lower.includes("tie") || lower.includes("draw")) {
      return { outcome: "draw", badge: existing, badgeBn: existing };
    }
    if (
      lower.includes(oppName.toLowerCase()) ||
      lower.includes("lost") ||
      lower.includes("loss")
    ) {
      return { outcome: "loss", badge: existing, badgeBn: existing };
    }
    return { outcome: "win", badge: existing, badgeBn: existing };
  }

  if (teamRuns === 0 && oppRuns === 0) {
    return {
      outcome: "unknown",
      badge: "Completed",
      badgeBn: "সম্পন্ন",
    };
  }

  if (teamRuns === oppRuns) {
    return {
      outcome: "draw",
      badge: "Match Tied / Draw",
      badgeBn: "ম্যাচ টাই / ড্র",
    };
  }

  const isOppBatting = match.battingTeam === "opponent";
  if (teamRuns > oppRuns) {
    if (!isOppBatting) {
      const maxW =
        (match.playingSquad?.length || 0) >= 2
          ? match.playingSquad!.length - 1
          : 10;
      const wLeft = Math.max(1, maxW - teamWkts);
      return {
        outcome: "win",
        badge: `Pragati Won by ${wLeft} Wicket${wLeft > 1 ? "s" : ""}`,
        badgeBn: `প্রগতি ${wLeft} উইকেটে জয়ী`,
      };
    }
    const margin = teamRuns - oppRuns;
    return {
      outcome: "win",
      badge: `Pragati Won by ${margin} Run${margin > 1 ? "s" : ""}`,
      badgeBn: `প্রগতি ${margin} রানে জয়ী`,
    };
  }

  if (isOppBatting) {
    const maxW =
      (match.opponentSquad?.length || 0) >= 2
        ? match.opponentSquad!.length - 1
        : 10;
    const wLeft = Math.max(1, maxW - oppWkts);
    return {
      outcome: "loss",
      badge: `${oppName} Won by ${wLeft} Wicket${wLeft > 1 ? "s" : ""}`,
      badgeBn: `${oppName} ${wLeft} উইকেটে জয়ী`,
    };
  }
  const margin = oppRuns - teamRuns;
  return {
    outcome: "loss",
    badge: `${oppName} Won by ${margin} Run${margin > 1 ? "s" : ""}`,
    badgeBn: `${oppName} ${margin} রানে জয়ী`,
  };
}

export interface MotmCandidate {
  playerId: string;
  playerName: string;
  jerseyNumber: number;
  team: "pragati" | "opponent";
  teamName: string;
  points: number;
  summary: string;
  summaryBn: string;
  isManual: boolean;
}

export function computeManOfTheMatch(
  match: Partial<Match>
): MotmCandidate | null {
  const homeSquad = match.playingSquad || [];
  const oppSquad = match.opponentSquad || [];
  if (homeSquad.length === 0 && oppSquad.length === 0) return null;

  const oppName = match.opponent || "Opponent";
  const outcome = computeMatchOutcome(match).outcome;

  const buildSummary = (p: Match["playingSquad"] extends (infer U)[] | undefined ? U : never) => {
    const parts: string[] = [];
    const partsBn: string[] = [];
    if ((p.runs || 0) > 0 || (p.ballsFaced || 0) > 0) {
      parts.push(`${p.runs || 0}(${p.ballsFaced || 0})`);
      partsBn.push(`${p.runs || 0} রান (${p.ballsFaced || 0} বল)`);
    }
    if ((p.wickets || 0) > 0) {
      parts.push(`${p.wickets}W/${p.runsConceded || 0}R`);
      partsBn.push(`${p.wickets} উইকেট`);
    }
    if ((p.catches || 0) > 0) {
      parts.push(`${p.catches}C`);
      partsBn.push(`${p.catches} ক্যাচ`);
    }
    if ((p.runOuts || 0) > 0) {
      parts.push(`${p.runOuts}RO`);
      partsBn.push(`${p.runOuts} রান আউট`);
    }
    if ((p.stumpings || 0) > 0) {
      parts.push(`${p.stumpings}ST`);
      partsBn.push(`${p.stumpings} স্টাম্পিং`);
    }
    if ((p.goals || 0) > 0) {
      parts.push(`${p.goals}G`);
      partsBn.push(`${p.goals} গোল`);
    }
    if ((p.assists || 0) > 0) {
      parts.push(`${p.assists}A`);
      partsBn.push(`${p.assists} অ্যাসিস্ট`);
    }
    return {
      summary: parts.join(" • ") || "Key Match Impact",
      summaryBn: partsBn.join(" • ") || "ম্যাচ সেরা পারফরম্যান্স",
    };
  };

  const scorePlayer = (
    p: NonNullable<Match["playingSquad"]>[number],
    team: "pragati" | "opponent"
  ): number => {
    let pts = 0;
    const runs = p.runs || 0;
    const balls = p.ballsFaced || 0;
    const fours = p.fours || 0;
    const sixes = p.sixes || 0;
    const wkts = p.wickets || 0;
    const catches = p.catches || 0;
    const runOuts = p.runOuts || 0;
    const stumpings = p.stumpings || 0;
    const runsConceded = p.runsConceded || 0;
    const overs = oversToBalls(p.oversBowled) / 6;

    // Batting impact
    pts += runs + fours + sixes * 2;
    if (runs >= 100) pts += 50;
    else if (runs >= 50) pts += 25;
    else if (runs >= 30) pts += 15;
    if (balls >= 6) {
      const sr = (runs / balls) * 100;
      if (sr >= 200) pts += 20;
      else if (sr >= 150) pts += 10;
    }
    if (runs === 0 && p.isOut) pts -= 5;

    // Bowling impact
    pts += wkts * 25;
    if (wkts >= 5) pts += 30;
    else if (wkts >= 3) pts += 15;
    if (overs >= 1) {
      const eco = runsConceded / overs;
      if (eco <= 6) pts += 15;
      else if (eco <= 8) pts += 8;
      else if (eco >= 12) pts -= 8;
    }

    // Fielding & non-cricket sports (ICC / Cricbuzz MVP: Catch = 10, Run-Out = 10, Stumping = 10)
    pts += catches * 10 + runOuts * 10 + stumpings * 10;
    pts += (p.goals || 0) * 25 + (p.assists || 0) * 15;

    // Winning team bonus
    if (
      (outcome === "win" && team === "pragati") ||
      (outcome === "loss" && team === "opponent")
    ) {
      pts += 15;
    }
    return Math.round(pts);
  };

  // Check manual MOTM override first
  for (const p of homeSquad) {
    if (p.isMotm) {
      const s = buildSummary(p);
      return {
        playerId: p.playerId,
        playerName: p.playerName,
        jerseyNumber: p.jerseyNumber,
        team: "pragati",
        teamName: "Pragati Jubo Gosthi",
        points: scorePlayer(p, "pragati"),
        summary: s.summary,
        summaryBn: s.summaryBn,
        isManual: true,
      };
    }
  }
  for (const p of oppSquad) {
    if (p.isMotm) {
      const s = buildSummary(p);
      return {
        playerId: p.playerId,
        playerName: p.playerName,
        jerseyNumber: p.jerseyNumber,
        team: "opponent",
        teamName: oppName,
        points: scorePlayer(p, "opponent"),
        summary: s.summary,
        summaryBn: s.summaryBn,
        isManual: true,
      };
    }
  }

  // Auto-select highest-impact player across both teams
  let best: MotmCandidate | null = null;
  const allEntries: Array<{
    p: NonNullable<Match["playingSquad"]>[number];
    team: "pragati" | "opponent";
    teamName: string;
  }> = [
    ...homeSquad.map((p) => ({
      p,
      team: "pragati" as const,
      teamName: "Pragati Jubo Gosthi",
    })),
    ...oppSquad.map((p) => ({
      p,
      team: "opponent" as const,
      teamName: oppName,
    })),
  ];

  for (const entry of allEntries) {
    const p = entry.p;
    const hasStats =
      (p.runs || 0) > 0 ||
      (p.wickets || 0) > 0 ||
      (p.catches || 0) > 0 ||
      (p.runOuts || 0) > 0 ||
      (p.stumpings || 0) > 0 ||
      (p.goals || 0) > 0 ||
      (p.assists || 0) > 0;
    if (!hasStats) continue;

    const pts = scorePlayer(p, entry.team);
    if (!best || pts > best.points) {
      const s = buildSummary(p);
      best = {
        playerId: p.playerId,
        playerName: p.playerName,
        jerseyNumber: p.jerseyNumber,
        team: entry.team,
        teamName: entry.teamName,
        points: pts,
        summary: s.summary,
        summaryBn: s.summaryBn,
        isManual: false,
      };
    }
  }

  return best;
}

export interface OverSummary {
  overNumber: number;
  balls: string[];
  legalBalls: number;
  runs: number;
  wickets: number;
  isComplete: boolean;
}

export function isLegalBallToken(ball: string): boolean {
  return (
    !ball.startsWith("WD") &&
    !ball.startsWith("NB") &&
    ball !== "RET" &&
    ball !== "RETH"
  );
}

export function isFreeHitNext(balls?: string[]): boolean {
  if (!balls || balls.length === 0) return false;
  return balls[balls.length - 1].startsWith("NB");
}

export function ballRuns(ball: string): number {
  if (ball === "W" || ball === "0" || ball === "RET" || ball === "RETH" || ball === "RO") {
    return 0;
  }
  if (ball === "WD" || ball === "NB") return 1;
  if (ball.startsWith("WD+") || ball.startsWith("NB+")) {
    const extra = Number.parseInt(ball.split("+")[1] || "0", 10);
    return 1 + (Number.isFinite(extra) ? extra : 0);
  }
  if (ball.startsWith("B+") || ball.startsWith("RO+")) {
    const extra = Number.parseInt(ball.split("+")[1] || "0", 10);
    return Number.isFinite(extra) ? extra : 0;
  }
  const n = Number.parseInt(ball, 10);
  return Number.isFinite(n) ? n : 0;
}

export function groupBallsIntoOvers(balls: string[]): OverSummary[] {
  if (!balls || balls.length === 0) return [];
  const overs: OverSummary[] = [];
  let current: OverSummary = {
    overNumber: 1,
    balls: [],
    legalBalls: 0,
    runs: 0,
    wickets: 0,
    isComplete: false,
  };

  for (const ball of balls) {
    current.balls.push(ball);
    current.runs += ballRuns(ball);
    if (ball === "W" || ball === "RET" || ball.startsWith("RO")) {
      current.wickets += 1;
    }
    if (isLegalBallToken(ball)) {
      current.legalBalls += 1;
    }
    if (current.legalBalls >= 6) {
      current.isComplete = true;
      overs.push(current);
      current = {
        overNumber: overs.length + 1,
        balls: [],
        legalBalls: 0,
        runs: 0,
        wickets: 0,
        isComplete: false,
      };
    }
  }

  if (current.balls.length > 0) {
    overs.push(current);
  }

  return overs;
}
