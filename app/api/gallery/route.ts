import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { ensureSeedData, getDb } from "@/lib/mongodb";
import type { GalleryImage } from "@/lib/types";

export async function GET() {
  try {
    await ensureSeedData();
    const db = await getDb();
    const docs = await db
      .collection("gallery")
      .find({})
      .sort({ year: -1, createdAt: -1 })
      .toArray();

    const images = docs.map((d) => ({ ...d, _id: d._id.toString() }));
    return NextResponse.json({ images });
  } catch (err) {
    console.error("GET /api/gallery error:", err);
    return NextResponse.json(
      { error: "Failed to load gallery." },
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
    const incomingUrls: string[] = Array.isArray(body?.imageUrls)
      ? body.imageUrls.map((u: unknown) => String(u).trim()).filter(Boolean)
      : [];
    const primaryUrl = incomingUrls[0] || String(body?.imageUrl || "").trim();

    if (!body?.title || !primaryUrl) {
      return NextResponse.json(
        { error: "Title and at least one image are required." },
        { status: 400 }
      );
    }

    const item: Omit<GalleryImage, "_id"> = {
      title: String(body.title).trim(),
      titleBn: body.titleBn ? String(body.titleBn).trim() : "",
      caption: String(body.caption || "").trim(),
      captionBn: body.captionBn ? String(body.captionBn).trim() : "",
      event: String(body.event || "Club Archive").trim(),
      year: Number(body.year) || new Date().getFullYear(),
      sport: body.sport || "Multi-Sport",
      imageUrl: primaryUrl,
      imageUrls: incomingUrls.length > 0 ? incomingUrls : [primaryUrl],
      publicId: body.publicId ? String(body.publicId) : undefined,
      createdAt: new Date().toISOString(),
    };

    const db = await getDb();
    const result = await db.collection("gallery").insertOne(item);
    return NextResponse.json(
      { image: { ...item, _id: result.insertedId.toString() } },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/gallery error:", err);
    return NextResponse.json(
      { error: "Failed to save gallery image." },
      { status: 500 }
    );
  }
}
