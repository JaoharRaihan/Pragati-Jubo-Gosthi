import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { isAdminAuthenticated } from "@/lib/auth";
import { getMatchById } from "@/lib/data";
import { getDb } from "@/lib/mongodb";
import { revalidateClubPaths } from "@/lib/revalidateClub";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const match = await getMatchById(id);
    if (!match) {
      return NextResponse.json({ error: "Match not found." }, { status: 404 });
    }
    return NextResponse.json(
      { match },
      {
        headers: {
          "Cache-Control": "public, s-maxage=2, stale-while-revalidate=4",
        },
      }
    );
  } catch (err) {
    console.error("GET /api/matches/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to load match." },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid match ID." }, { status: 400 });
    }

    const body = await req.json();
    const updateFields: Record<string, unknown> = {};
    const allowed = [
      "title",
      "titleBn",
      "sport",
      "opponent",
      "opponentBn",
      "opponentLogoUrl",
      "venue",
      "venueBn",
      "matchDate",
      "deadlineDate",
      "status",
      "teamScore",
      "teamOvers",
      "teamExtras",
      "opponentScore",
      "opponentOvers",
      "opponentExtras",
      "tossInfo",
      "liveNote",
      "liveStreamUrl",
      "totalOvers",
      "battingTeam",
      "strikerName",
      "nonStrikerName",
      "bowlerName",
      "recentBalls",
      "scoreSummary",
      "resultBadge",
      "notes",
      "playingSquad",
      "opponentSquad",
    ];
    for (const key of allowed) {
      if (body[key] !== undefined) {
        if (
          (key === "playingSquad" || key === "opponentSquad") &&
          Array.isArray(body[key])
        ) {
          updateFields[key] = body[key]
            .filter((item: unknown): item is Record<string, unknown> => Boolean(item && typeof item === "object"))
            .map((item: Record<string, unknown>) => ({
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
            .filter((item: { playerId: string; playerName: string }) => item.playerId && item.playerName);
        } else {
          updateFields[key] = body[key];
        }
      }
    }

    const db = await getDb();
    const updated = await db
      .collection("matches")
      .findOneAndUpdate(
        { _id: new ObjectId(id) },
        { $set: updateFields },
        { returnDocument: "after" }
      );

    revalidateClubPaths([`/matches/${id}`]);

    return NextResponse.json({
      ok: true,
      match: updated ? { ...updated, _id: updated._id.toString() } : null,
    });
  } catch (err) {
    console.error("PATCH /api/matches/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to update match." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid match ID." }, { status: 400 });
    }

    const db = await getDb();
    await db.collection("matches").deleteOne({ _id: new ObjectId(id) });
    revalidateClubPaths([`/matches/${id}`]);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/matches/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to delete match." },
      { status: 500 }
    );
  }
}
