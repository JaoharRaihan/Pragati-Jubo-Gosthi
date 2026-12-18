import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { isAdminAuthenticated } from "@/lib/auth";
import { deleteFromCloudinary } from "@/lib/cloudinary";
import { getDb } from "@/lib/mongodb";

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
