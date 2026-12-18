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
      return NextResponse.json({ error: "Invalid player ID." }, { status: 400 });
    }

    const body = await req.json();
    const updateFields: Record<string, unknown> = {};
    const allowed = [
      "name",
      "jerseyNumber",
      "sport",
      "role",
      "ageTrack",
      "isCaptain",
      "matchesPlayed",
      "highlights",
      "bio",
      "photoUrl",
    ];
    for (const key of allowed) {
      if (body[key] !== undefined) {
        updateFields[key] = body[key];
      }
    }

    const db = await getDb();
    await db
      .collection("players")
      .updateOne({ _id: new ObjectId(id) }, { $set: updateFields });

    return NextResponse.json({ ok: true });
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
