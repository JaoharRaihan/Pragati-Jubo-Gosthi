import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { ensureSeedData, getDb } from "@/lib/mongodb";
import { revalidateClubPaths } from "@/lib/revalidateClub";
import type { Player } from "@/lib/types";

export async function GET() {
  try {
    await ensureSeedData();
    const db = await getDb();
    const docs = await db.collection("players").find({}).toArray();

    const players = docs
      .map((d) => ({ ...(d as unknown as Player), _id: d._id.toString() }))
      .sort((a, b) => {
        const capDiff =
          Number(Boolean(b.isCaptain)) - Number(Boolean(a.isCaptain));
        if (capDiff !== 0) return capDiff;
        const yearA = a.joinedYear || new Date(a.createdAt).getFullYear();
        const yearB = b.joinedYear || new Date(b.createdAt).getFullYear();
        if (yearA !== yearB) return yearA - yearB;
        const timeDiff =
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        if (timeDiff !== 0) return timeDiff;
        return (a.jerseyNumber || 0) - (b.jerseyNumber || 0);
      });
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
      isLegend: Boolean(body.isLegend),
      matchesPlayed: Number(body.matchesPlayed) || 0,
      baseStats:
        body.baseStats && typeof body.baseStats === "object"
          ? {
              runs: Math.max(0, Number(body.baseStats.runs) || 0),
              wickets: Math.max(0, Number(body.baseStats.wickets) || 0),
              catches: Math.max(0, Number(body.baseStats.catches) || 0),
              runOuts: Math.max(0, Number(body.baseStats.runOuts) || 0),
              stumpings: Math.max(0, Number(body.baseStats.stumpings) || 0),
              goals: Math.max(0, Number(body.baseStats.goals) || 0),
              assists: Math.max(0, Number(body.baseStats.assists) || 0),
              motm: Math.max(0, Number(body.baseStats.motm) || 0),
            }
          : undefined,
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
    revalidateClubPaths();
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
