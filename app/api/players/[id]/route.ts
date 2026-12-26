import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { isAdminAuthenticated } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import { revalidateClubPaths } from "@/lib/revalidateClub";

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
      return NextResponse.json({ error: "Invalid player ID." }, { status: 400 });
    }

    const body = await req.json();
    const updateFields: Record<string, unknown> = {};
    const allowed = [
      "name",
      "nameBn",
      "jerseyNumber",
      "sport",
      "role",
      "roleBn",
      "ageTrack",
      "isCaptain",
      "isLegend",
      "matchesPlayed",
      "baseStats",
      "joinedYear",
      "highlights",
      "highlightsBn",
      "bio",
      "facebookUrl",
      "whatsappUrl",
      "photoUrl",
    ];
    for (const key of allowed) {
      if (body[key] !== undefined) {
        if (key === "baseStats" && body[key] && typeof body[key] === "object") {
          const b = body[key] as Record<string, unknown>;
          updateFields.baseStats = {
            runs: Math.max(0, Number(b.runs) || 0),
            wickets: Math.max(0, Number(b.wickets) || 0),
            catches: Math.max(0, Number(b.catches) || 0),
            runOuts: Math.max(0, Number(b.runOuts) || 0),
            stumpings: Math.max(0, Number(b.stumpings) || 0),
            goals: Math.max(0, Number(b.goals) || 0),
            assists: Math.max(0, Number(b.assists) || 0),
            motm: Math.max(0, Number(b.motm) || 0),
          };
        } else {
          updateFields[key] = body[key];
        }
      }
    }

    const db = await getDb();
    const updated = await db
      .collection("players")
      .findOneAndUpdate(
        { _id: new ObjectId(id) },
        { $set: updateFields },
        { returnDocument: "after" }
      );

    revalidateClubPaths();

    return NextResponse.json({
      ok: true,
      player: updated ? { ...updated, _id: updated._id.toString() } : null,
    });
  } catch (err) {
    console.error("PATCH /api/players/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to update player." },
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
      return NextResponse.json({ error: "Invalid player ID." }, { status: 400 });
    }

    const db = await getDb();
    await db.collection("players").deleteOne({ _id: new ObjectId(id) });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/players/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to delete player." },
      { status: 500 }
    );
  }
}
