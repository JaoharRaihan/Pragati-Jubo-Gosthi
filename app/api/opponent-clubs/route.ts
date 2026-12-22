import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import type { OpponentClubPlayer } from "@/lib/types";

function sanitizePlayers(raw: unknown): OpponentClubPlayer[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: OpponentClubPlayer[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const obj = item as Record<string, unknown>;
    const name = String(obj.name || obj.playerName || "").trim();
    if (!name) continue;
    const key = name.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    const jn = Number(obj.jerseyNumber);
    out.push({
      name,
      jerseyNumber: Number.isFinite(jn) && jn > 0 ? jn : undefined,
    });
  }
  return out;
}

export async function GET() {
  try {
    const db = await getDb();
    const docs = await db
      .collection("opponent_clubs")
      .find({})
      .sort({ name: 1 })
      .toArray();
    return NextResponse.json({
      clubs: docs.map((d) => ({ ...d, _id: d._id.toString() })),
    });
  } catch (err) {
    console.error("GET /api/opponent-clubs error:", err);
    return NextResponse.json(
      { error: "Failed to load opponent clubs." },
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
    const name = String(body?.name || "").trim();
    if (!name) {
      return NextResponse.json(
        { error: "Club name is required." },
        { status: 400 }
      );
    }

    const db = await getDb();
    const col = db.collection("opponent_clubs");
    const now = new Date().toISOString();
    const nameBn = body.nameBn ? String(body.nameBn).trim() : undefined;
    const logoUrl = body.logoUrl ? String(body.logoUrl).trim() : undefined;
    const players = sanitizePlayers(body.players);

    const existing = await col.findOne({
      name: { $regex: new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i") },
    });

    if (existing) {
      const mergedPlayers =
        players.length > 0
          ? players
          : Array.isArray(existing.players)
          ? existing.players
          : [];
      const updateDoc: Record<string, unknown> = {
        name,
        players: mergedPlayers,
        updatedAt: now,
      };
      if (nameBn) updateDoc.nameBn = nameBn;
      if (logoUrl) updateDoc.logoUrl = logoUrl;

      await col.updateOne({ _id: existing._id }, { $set: updateDoc });
      const updated = await col.findOne({ _id: existing._id });
      return NextResponse.json({
        club: updated ? { ...updated, _id: updated._id.toString() } : null,
      });
    }

    const newClub = {
      name,
      ...(nameBn ? { nameBn } : {}),
      ...(logoUrl ? { logoUrl } : {}),
      players,
      createdAt: now,
      updatedAt: now,
    };
    const res = await col.insertOne(newClub);
    return NextResponse.json(
      { club: { ...newClub, _id: res.insertedId.toString() } },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/opponent-clubs error:", err);
    return NextResponse.json(
      { error: "Failed to save opponent club." },
      { status: 500 }
    );
  }
}
