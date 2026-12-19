import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { isAdminAuthenticated } from "@/lib/auth";
import { deleteFromCloudinary } from "@/lib/cloudinary";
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
      return NextResponse.json({ error: "Invalid image ID." }, { status: 400 });
    }

    const body = await req.json();
    const update: Record<string, unknown> = {};
    if (body.title !== undefined) update.title = String(body.title).trim();
    if (body.titleBn !== undefined) update.titleBn = String(body.titleBn).trim();
    if (body.caption !== undefined) update.caption = String(body.caption).trim();
    if (body.captionBn !== undefined) update.captionBn = String(body.captionBn).trim();
    if (body.event !== undefined) update.event = String(body.event).trim();
    if (body.year !== undefined) update.year = Number(body.year) || new Date().getFullYear();
    if (body.sport !== undefined) update.sport = body.sport;
    if (Array.isArray(body.imageUrls) && body.imageUrls.length > 0) {
      const cleaned = body.imageUrls
        .map((u: unknown) => String(u).trim())
        .filter(Boolean);
      if (cleaned.length > 0) {
        update.imageUrls = cleaned;
        update.imageUrl = cleaned[0];
      }
    } else if (body.imageUrl !== undefined) {
      update.imageUrl = String(body.imageUrl).trim();
    }

    const db = await getDb();
    const result = await db
      .collection("gallery")
      .findOneAndUpdate(
        { _id: new ObjectId(id) },
        { $set: update },
        { returnDocument: "after" }
      );

    if (!result) {
      return NextResponse.json({ error: "Image not found." }, { status: 404 });
    }

    return NextResponse.json({
      image: { ...result, _id: result._id.toString() },
    });
  } catch (err) {
    console.error("PATCH /api/gallery/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to update gallery image." },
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
      return NextResponse.json({ error: "Invalid image ID." }, { status: 400 });
    }

    const db = await getDb();
    const doc = await db
      .collection("gallery")
      .findOne({ _id: new ObjectId(id) });

    if (doc?.publicId) {
      await deleteFromCloudinary(String(doc.publicId));
    }

    await db.collection("gallery").deleteOne({ _id: new ObjectId(id) });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/gallery/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to delete gallery image." },
      { status: 500 }
    );
  }
}
