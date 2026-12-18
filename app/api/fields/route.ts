import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { ensureSeedData, getDb } from "@/lib/mongodb";
import type { ClubField } from "@/lib/types";

export async function GET() {
  try {
    await ensureSeedData();
    const db = await getDb();
    const docs = await db
      .collection("fields")
      .find({})
      .sort({ createdAt: 1 })
      .toArray();
    return NextResponse.json({
      fields: docs.map((d) => ({ ...d, _id: d._id.toString() })),
    });
  } catch (err) {
    console.error("GET /api/fields error:", err);
    return NextResponse.json(
      { error: "Failed to load fields." },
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
    if (!body?.name || !body?.location) {
      return NextResponse.json(
        { error: "Field name and location are required." },
        { status: 400 }
      );
    }

    const field: Omit<ClubField, "_id"> = {
      name: String(body.name).trim(),
      tag: String(body.tag || "Club Field").trim(),
      location: String(body.location).trim(),
      mapUrl: body.mapUrl ? String(body.mapUrl).trim() : "",
      sports: String(body.sports || "Cricket & Football").trim(),
      schedule: String(body.schedule || "Daily Training").trim(),
      ageTracks: String(body.ageTracks || "All Generations").trim(),
      highlights: String(body.highlights || "").trim(),
      photos: Array.isArray(body.photos) ? body.photos : [],
      createdAt: new Date().toISOString(),
    };

    const db = await getDb();
    const result = await db.collection("fields").insertOne(field);
    return NextResponse.json(
      { field: { ...field, _id: result.insertedId.toString() } },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/fields error:", err);
    return NextResponse.json(
      { error: "Failed to create field." },
      { status: 500 }
    );
  }
}
