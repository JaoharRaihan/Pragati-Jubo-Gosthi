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
