import type { MatchPlayerStat } from "./types";

export interface TeamAnalysis {
  totalRuns: number;
  wicketsLost: number;
  oversNum: number;
  runRate: number;
  fours: number;
  sixes: number;
  boundaryRuns: number;
  runningRuns: number;
  extras: number;
  ballsFaced: number;
  dots: number;
  dotPct: number;
  boundaryPct: number;
  topScorer: { name: string; runs: number; balls: number } | null;
  insights: Array<{ type: "good" | "warn" | "info"; text: string; textBn: string }>;
}

export interface PlayerAnalysis {
  playerName: string;
  jerseyNumber: number;
  runs: number;
  ballsFaced: number;
  sr: number;
  dots: number;
  ones: number;
  twos: number;
  threes: number;
  fours: number;
  sixes: number;
  dotPct: number;
  boundaryPct: number;
  oversBowled: string;
  runsConceded: number;
  wickets: number;
  economy: number;
  batTag: { label: string; labelBn: string; tone: "good" | "warn" | "neutral" } | null;
  bowlTag: { label: string; labelBn: string; tone: "good" | "warn" | "neutral" } | null;
}

export function parseOversDecimal(oversStr?: string): number {
  if (!oversStr) return 0;
  const clean = oversStr.replace(/[^\d.]/g, "");
  const [wStr, bStr] = clean.split(".");
  const whole = Number.parseInt(wStr || "0", 10) || 0;
  const balls = Number.parseInt(bStr || "0", 10) || 0;
  return whole + balls / 6;
}

export function computeTeamAnalysis(
  battingSquad: MatchPlayerStat[],
  bowlingSquadAgainst: MatchPlayerStat[],
  scoreStr?: string,
  oversStr?: string,
  extrasInput?: number
): TeamAnalysis {
  const [sRunsStr, sWktsStr] = (scoreStr || "").split("/");
  const batRunsSum = battingSquad.reduce((s, p) => s + (p.runs || 0), 0);
  const extras = extrasInput ?? 0;
  const parsedRuns = Number.parseInt(sRunsStr || "", 10);
  const totalRuns = Number.isFinite(parsedRuns) ? parsedRuns : batRunsSum + extras;
  const parsedWkts = Number.parseInt(sWktsStr || "", 10);
  const wicketsLost = Number.isFinite(parsedWkts)
    ? parsedWkts
    : battingSquad.filter((p) => p.isOut).length;

  const oversNum = parseOversDecimal(oversStr);
  const runRate = oversNum > 0 ? totalRuns / oversNum : 0;

  const fours = battingSquad.reduce((s, p) => s + (p.fours || 0), 0);
  const sixes = battingSquad.reduce((s, p) => s + (p.sixes || 0), 0);
  const boundaryRuns = fours * 4 + sixes * 6;
  const runningRuns = Math.max(0, batRunsSum - boundaryRuns);

  const ballsFaced = battingSquad.reduce((s, p) => s + (p.ballsFaced || 0), 0);
  const dots = battingSquad.reduce((s, p) => s + (p.dots || 0), 0);
  const dotPct = ballsFaced > 0 ? Math.round((dots / ballsFaced) * 100) : 0;
  const boundaryPct =
    totalRuns > 0 ? Math.round((boundaryRuns / totalRuns) * 100) : 0;

  const sortedBat = [...battingSquad].sort((a, b) => (b.runs || 0) - (a.runs || 0));
  const top = sortedBat[0];
  const topScorer =
    top && (top.runs || 0) > 0
      ? { name: top.playerName, runs: top.runs || 0, balls: top.ballsFaced || 0 }
      : null;

  const insights: TeamAnalysis["insights"] = [];

  if (totalRuns > 0) {
    if (boundaryPct >= 60) {
      insights.push({
        type: "good",
        text: `Strong boundary power: ${boundaryPct}% of runs came from 4s & 6s (${fours}×4s, ${sixes}×6s).`,
        textBn: `দুর্দান্ত বাউন্ডারি: মোট রানের ${boundaryPct}% এসেছে চার-ছক্কা থেকে (${fours}টি ৪, ${sixes}টি ৬)।`,
      });
    } else if (ballsFaced >= 12 && boundaryPct < 35) {
      insights.push({
        type: "warn",
        text: `Low boundary rate (${boundaryPct}%): Team needs more aggressive gap-finding shots.`,
        textBn: `বাউন্ডারি কম (${boundaryPct}%): দলের আরও আক্রমণাত্মক শট ও বাউন্ডারি প্রয়োজন।`,
      });
    }

    if (ballsFaced >= 12 && dotPct >= 45) {
      insights.push({
        type: "warn",
        text: `High dot-ball pressure (${dotPct}%): Focus on rotating strike with quick 1s & 2s.`,
        textBn: `ডট বল বেশি (${dotPct}%): ১ ও ২ রান নিয়ে স্ট্রাইক রোটেট করা বাড়াতে হবে।`,
      });
    } else if (ballsFaced >= 12 && dots > 0 && dotPct <= 30) {
      insights.push({
        type: "good",
        text: `Great strike rotation: Only ${dotPct}% dot balls faced.`,
        textBn: `চমৎকার স্ট্রাইক রোটেশন: মাত্র ${dotPct}% ডট বল হয়েছে।`,
      });
    }
  }

  if (extras >= 10) {
    insights.push({
      type: "warn",
      text: `Opponent conceded ${extras} extras — bowling side needs tighter line & length.`,
      textBn: `অতিরিক্ত রান বেশি (${extras}): বোলারদের লাইন ও লেন্থ আরও নিখুঁত করতে হবে।`,
    });
  } else if (oversNum >= 3 && extras <= 4) {
    insights.push({
      type: "good",
      text: `Disciplined bowling against them: only ${extras} extras conceded.`,
      textBn: `নিয়ন্ত্রিত বোলিং: মাত্র ${extras}টি অতিরিক্ত রান দেওয়া হয়েছে।`,
    });
  }

  const bestBowler = [...bowlingSquadAgainst]
    .filter((b) => (b.wickets || 0) > 0 || parseOversDecimal(b.oversBowled) > 0)
    .sort((a, b) => (b.wickets || 0) - (a.wickets || 0) || (a.runsConceded || 0) - (b.runsConceded || 0))[0];

  if (bestBowler && (bestBowler.wickets || 0) > 0) {
    insights.push({
      type: "info",
      text: `Key threat with the ball: ${bestBowler.playerName} (${bestBowler.wickets}W for ${bestBowler.runsConceded ?? 0} runs).`,
      textBn: `সেরা বোলার: ${bestBowler.playerName} (${bestBowler.runsConceded ?? 0} রানে ${bestBowler.wickets} উইকেট)।`,
    });
  }

  return {
    totalRuns,
    wicketsLost,
    oversNum,
    runRate,
    fours,
    sixes,
    boundaryRuns,
    runningRuns,
    extras,
    ballsFaced,
    dots,
    dotPct,
    boundaryPct,
    topScorer,
    insights,
  };
}

export function computePlayerAnalysis(p: MatchPlayerStat): PlayerAnalysis {
  const runs = p.runs || 0;
  const ballsFaced = p.ballsFaced || 0;
  const dots = p.dots || 0;
  const ones = p.ones || 0;
  const twos = p.twos || 0;
  const threes = p.threes || 0;
  const fours = p.fours || 0;
  const sixes = p.sixes || 0;
  const sr = ballsFaced > 0 ? (runs / ballsFaced) * 100 : 0;
  const dotPct = ballsFaced > 0 ? Math.round((dots / ballsFaced) * 100) : 0;
  const bRuns = fours * 4 + sixes * 6;
  const boundaryPct = runs > 0 ? Math.round((bRuns / runs) * 100) : 0;

  const oversDec = parseOversDecimal(p.oversBowled);
  const runsConceded = p.runsConceded || 0;
  const wickets = p.wickets || 0;
  const economy = oversDec > 0 ? runsConceded / oversDec : 0;

  let batTag: PlayerAnalysis["batTag"] = null;
  if (ballsFaced > 0 || runs > 0 || p.isOut) {
    if (runs === 0 && p.isOut) {
      batTag = { label: "Early Dismissal", labelBn: "শূন্য রানে আউট", tone: "warn" };
    } else if (sr >= 160 && fours + sixes >= 2) {
      batTag = { label: "Power Hitter", labelBn: "পাওয়ার হিটার", tone: "good" };
    } else if (ballsFaced >= 5 && dotPct >= 50) {
      batTag = { label: "Needs Rotation", labelBn: "স্ট্রাইক রোটেশন প্রয়োজন", tone: "warn" };
    } else if (sr >= 100) {
      batTag = { label: "Solid / Anchor", labelBn: "নির্ভরযোগ্য ব্যাটিং", tone: "good" };
    } else {
      batTag = { label: "Building Innings", labelBn: "ধীরগতির ইনিংস", tone: "neutral" };
    }
  }

  let bowlTag: PlayerAnalysis["bowlTag"] = null;
  if (oversDec > 0 || wickets > 0 || runsConceded > 0) {
    if (wickets >= 2) {
      bowlTag = { label: "Strike Bowler", labelBn: "স্ট্রাইক বোলার", tone: "good" };
    } else if (oversDec >= 1 && economy <= 6.5) {
      bowlTag = { label: "Economical", labelBn: "কিপটে বোলিং", tone: "good" };
    } else if (oversDec >= 1 && economy >= 10.5) {
      bowlTag = { label: "Expensive", labelBn: "খরচে বোলিং", tone: "warn" };
    } else {
      bowlTag = { label: "Steady Spell", labelBn: "সাধারণ স্পেল", tone: "neutral" };
    }
  }

  return {
    playerName: p.playerName,
    jerseyNumber: p.jerseyNumber,
    runs,
    ballsFaced,
    sr,
    dots,
    ones,
    twos,
    threes,
    fours,
    sixes,
    dotPct,
    boundaryPct,
    oversBowled: p.oversBowled || "0.0",
    runsConceded,
    wickets,
    economy,
    batTag,
    bowlTag,
  };
}
