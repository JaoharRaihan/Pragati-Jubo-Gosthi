import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { isAdminAuthenticated } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";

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
      "venue",
      "venueBn",
      "matchDate",
      "deadlineDate",
      "status",
      "scoreSummary",
      "resultBadge",
      "notes",
      "playingSquad",
    ];
    for (const key of allowed) {
      if (body[key] !== undefined) {
        if (key === "playingSquad" && Array.isArray(body[key])) {
          updateFields[key] = body[key]
            .filter((item: unknown): item is Record<string, unknown> => Boolean(item && typeof item === "object"))
            .map((item: Record<string, unknown>) => ({
              playerId: String(item.playerId || "").trim(),
              playerName: String(item.playerName || "").trim(),
              jerseyNumber: Number(item.jerseyNumber) || 0,
              runs: Math.max(0, Number(item.runs) || 0),
              wickets: Math.max(0, Number(item.wickets) || 0),
              catches: Math.max(0, Number(item.catches) || 0),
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
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/matches/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to delete match." },
      { status: 500 }
    );
  }
}
