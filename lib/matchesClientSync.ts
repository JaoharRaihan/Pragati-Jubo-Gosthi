import type { Match } from "./types";

let inFlight: Promise<Match[] | null> | null = null;
let lastMatches: Match[] | null = null;
let lastFetchedAt = 0;

/**
 * Coalesces concurrent /api/matches polls across HeroMatchCard and MatchesClient
 * so mobile clients on slow networks only make one request per interval.
 */
export async function fetchMatchesShared(): Promise<Match[] | null> {
  const now = Date.now();
  if (lastMatches && now - lastFetchedAt < 2000) {
    return lastMatches;
  }
  if (inFlight) {
    return inFlight;
  }

  inFlight = (async () => {
    try {
      const res = await fetch("/api/matches");
      if (!res.ok) return null;
      const data = await res.json();
      if (Array.isArray(data.matches)) {
        lastMatches = data.matches;
        lastFetchedAt = Date.now();
        return lastMatches;
      }
      return null;
    } catch {
      return null;
    } finally {
      inFlight = null;
    }
  })();

  return inFlight;
}
