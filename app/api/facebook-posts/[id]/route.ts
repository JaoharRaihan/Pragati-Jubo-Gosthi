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
      return NextResponse.json({ error: "Invalid post ID." }, { status: 400 });
    }

    const body = await req.json();
    const update: Record<string, unknown> = {};
    if (body.url !== undefined) update.url = String(body.url).trim();
    if (body.title !== undefined) update.title = String(body.title).trim();
    if (body.titleBn !== undefined) update.titleBn = String(body.titleBn).trim();
    if (body.type !== undefined) update.type = body.type;
    if (body.dateLabel !== undefined) update.dateLabel = String(body.dateLabel).trim();

    const db = await getDb();
    const result = await db
      .collection("facebook_posts")
      .findOneAndUpdate(
        { _id: new ObjectId(id) },
        { $set: update },
        { returnDocument: "after" }
      );

    if (!result) {
      return NextResponse.json({ error: "Post not found." }, { status: 404 });
    }

    return NextResponse.json({
      post: { ...result, _id: result._id.toString() },
    });
  } catch (err) {
    console.error("PATCH /api/facebook-posts/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to update Facebook post." },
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
      return NextResponse.json({ error: "Invalid post ID." }, { status: 400 });
    }

    const db = await getDb();
    await db.collection("facebook_posts").deleteOne({ _id: new ObjectId(id) });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/facebook-posts/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to delete Facebook post." },
      { status: 500 }
    );
  }
}
