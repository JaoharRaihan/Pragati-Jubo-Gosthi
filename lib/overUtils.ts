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
