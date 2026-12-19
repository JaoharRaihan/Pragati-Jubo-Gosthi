import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { ensureSeedData, getDb } from "@/lib/mongodb";
import type { Player } from "@/lib/types";

export async function GET() {
  try {
    await ensureSeedData();
    const db = await getDb();
    const docs = await db
      .collection("players")
      .find({})
      .sort({ isCaptain: -1, jerseyNumber: 1 })
      .toArray();

    const players = docs.map((d) => ({ ...d, _id: d._id.toString() }));
    return NextResponse.json({ players });
  } catch (err) {
    console.error("GET /api/players error:", err);
    return NextResponse.json(
      { error: "Failed to load players." },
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
    if (!body?.name || !body?.sport || !body?.role) {
      return NextResponse.json(
        { error: "Name, sport, and role are required." },
        { status: 400 }
      );
    }

    const player: Omit<Player, "_id"> = {
      name: String(body.name).trim(),
      nameBn: body.nameBn ? String(body.nameBn).trim() : "",
      jerseyNumber: Number(body.jerseyNumber) || 0,
      sport: body.sport,
      role: String(body.role).trim(),
      roleBn: body.roleBn ? String(body.roleBn).trim() : "",
      ageTrack: body.ageTrack || "Adults (20–49)",
      isCaptain: Boolean(body.isCaptain),
      matchesPlayed: Number(body.matchesPlayed) || 0,
      joinedYear: Number(body.joinedYear) || new Date().getFullYear(),
      highlights: String(body.highlights || "").trim(),
      highlightsBn: body.highlightsBn ? String(body.highlightsBn).trim() : "",
      bio: String(body.bio || "").trim(),
      facebookUrl: body.facebookUrl ? String(body.facebookUrl).trim() : "",
      whatsappUrl: body.whatsappUrl ? String(body.whatsappUrl).trim() : "",
      photoUrl: String(body.photoUrl || "/images/gallery/image_2.png").trim(),
      createdAt: new Date().toISOString(),
    };

    const db = await getDb();
    const result = await db.collection("players").insertOne(player);
    return NextResponse.json(
      { player: { ...player, _id: result.insertedId.toString() } },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/players error:", err);
    return NextResponse.json(
      { error: "Failed to create player." },
      { status: 500 }
    );
  }
}
