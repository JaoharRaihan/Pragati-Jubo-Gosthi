import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { ensureSeedData, getDb } from "@/lib/mongodb";
import { revalidateClubPaths } from "@/lib/revalidateClub";
import type { Match, MatchPlayerStat } from "@/lib/types";

function sanitizePlayingSquad(raw: unknown): MatchPlayerStat[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === "object"))
    .map((item) => ({
      playerId: String(item.playerId || "").trim(),
      playerName: String(item.playerName || "").trim(),
      jerseyNumber: Number(item.jerseyNumber) || 0,
      runs: Math.max(0, Number(item.runs) || 0),
      ballsFaced: Math.max(0, Number(item.ballsFaced) || 0),
      dots: Math.max(0, Number(item.dots) || 0),
      ones: Math.max(0, Number(item.ones) || 0),
      twos: Math.max(0, Number(item.twos) || 0),
      threes: Math.max(0, Number(item.threes) || 0),
      fours: Math.max(0, Number(item.fours) || 0),
      sixes: Math.max(0, Number(item.sixes) || 0),
      isOut: Boolean(item.isOut),
      dismissalText: item.dismissalText ? String(item.dismissalText).trim() : "",
      oversBowled: item.oversBowled ? String(item.oversBowled).trim() : "",
      runsConceded: Math.max(0, Number(item.runsConceded) || 0),
      wickets: Math.max(0, Number(item.wickets) || 0),
      catches: Math.max(0, Number(item.catches) || 0),
      runOuts: Math.max(0, Number(item.runOuts) || 0),
      stumpings: Math.max(0, Number(item.stumpings) || 0),
      goals: Math.max(0, Number(item.goals) || 0),
      assists: Math.max(0, Number(item.assists) || 0),
      isMotm: Boolean(item.isMotm),
    }))
    .filter((item) => item.playerId && item.playerName);
}

export async function GET() {
  try {
    await ensureSeedData();
    const db = await getDb();
    const docs = await db
      .collection("matches")
      .find({})
      .sort({ matchDate: 1 })
      .toArray();

    const matches = docs.map((d) => ({ ...d, _id: d._id.toString() }));
    return NextResponse.json(
      { matches },
      {
        headers: {
          "Cache-Control": "public, s-maxage=2, stale-while-revalidate=4",
        },
      }
    );
  } catch (err) {
    console.error("GET /api/matches error:", err);
    return NextResponse.json(
      { error: "Failed to load matches." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    if (!body?.title || !body?.opponent || !body?.matchDate) {
      return NextResponse.json(
        { error: "Title, opponent, and match date are required." },
        { status: 400 }
      );
    }

    const match: Omit<Match, "_id"> = {
      title: String(body.title).trim(),
      titleBn: body.titleBn ? String(body.titleBn).trim() : "",
      sport: body.sport || "Cricket",
      opponent: String(body.opponent).trim(),
      opponentBn: body.opponentBn ? String(body.opponentBn).trim() : "",
      opponentLogoUrl: body.opponentLogoUrl
        ? String(body.opponentLogoUrl).trim()
        : "",
      venue: String(body.venue || "Pragati Central Turf Ground").trim(),
      venueBn: body.venueBn ? String(body.venueBn).trim() : "",
      matchDate: new Date(body.matchDate).toISOString(),
      deadlineDate: new Date(body.deadlineDate || body.matchDate).toISOString(),
      status:
        body.status === "completed"
          ? "completed"
          : body.status === "live"
          ? "live"
          : "upcoming",
      teamScore: body.teamScore ? String(body.teamScore).trim() : "",
      teamOvers: body.teamOvers ? String(body.teamOvers).trim() : "",
      teamExtras: Math.max(0, Number(body.teamExtras) || 0),
      opponentScore: body.opponentScore ? String(body.opponentScore).trim() : "",
      opponentOvers: body.opponentOvers ? String(body.opponentOvers).trim() : "",
      opponentExtras: Math.max(0, Number(body.opponentExtras) || 0),
      tossInfo: body.tossInfo ? String(body.tossInfo).trim() : "",
      liveNote: body.liveNote ? String(body.liveNote).trim() : "",
      liveStreamUrl: body.liveStreamUrl ? String(body.liveStreamUrl).trim() : "",
      totalOvers:
        Number(body.totalOvers) > 0 ? Number(body.totalOvers) : undefined,
      scoreSummary: body.scoreSummary ? String(body.scoreSummary).trim() : "",
      resultBadge: body.resultBadge ? String(body.resultBadge).trim() : "",
      notes: body.notes ? String(body.notes).trim() : "",
      playingSquad: sanitizePlayingSquad(body.playingSquad),
      opponentSquad: sanitizePlayingSquad(body.opponentSquad),
      createdAt: new Date().toISOString(),
    };

    const db = await getDb();
    const result = await db.collection("matches").insertOne(match);
    revalidateClubPaths([`/matches/${result.insertedId.toString()}`]);
    return NextResponse.json(
      { match: { ...match, _id: result.insertedId.toString() } },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/matches error:", err);
    return NextResponse.json(
      { error: "Failed to create match." },
      { status: 500 }
    );
  }
}
