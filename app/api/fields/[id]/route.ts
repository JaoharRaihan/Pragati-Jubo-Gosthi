import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { isAdminAuthenticated } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import type { ClubField } from "@/lib/types";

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
      return NextResponse.json({ error: "Invalid field ID." }, { status: 400 });
    }

    const body = await req.json();
    const db = await getDb();
    const col = db.collection<ClubField>("fields");

    if (body.addPhoto?.url) {
      await col.updateOne(
        { _id: new ObjectId(id) as unknown as string },
        {
          $push: {
            photos: {
              url: String(body.addPhoto.url),
              caption: String(body.addPhoto.caption || "").trim(),
              uploadedAt: new Date().toISOString(),
            },
          },
        }
      );
      return NextResponse.json({ ok: true });
    }

    if (body.removePhotoUrl) {
      await col.updateOne(
        { _id: new ObjectId(id) as unknown as string },
        {
          $pull: {
            photos: { url: String(body.removePhotoUrl) },
          },
        }
      );
      return NextResponse.json({ ok: true });
    }

    const updateFields: Record<string, unknown> = {};
    const allowed = [
      "name",
      "tag",
      "location",
      "mapUrl",
      "sports",
      "schedule",
      "ageTracks",
      "highlights",
    ];
    for (const key of allowed) {
      if (body[key] !== undefined) {
        updateFields[key] = body[key];
      }
    }

    await col.updateOne(
      { _id: new ObjectId(id) as unknown as string },
      { $set: updateFields }
    );
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("PATCH /api/fields/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to update field." },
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
      return NextResponse.json({ error: "Invalid field ID." }, { status: 400 });
    }

    const db = await getDb();
    await db.collection("fields").deleteOne({ _id: new ObjectId(id) });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/fields/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to delete field." },
      { status: 500 }
    );
  }
}
