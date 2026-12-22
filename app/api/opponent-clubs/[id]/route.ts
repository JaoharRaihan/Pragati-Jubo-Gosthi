import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { isAdminAuthenticated } from "@/lib/auth";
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
      return NextResponse.json({ error: "Invalid club ID." }, { status: 400 });
    }
    const db = await getDb();
    await db.collection("opponent_clubs").deleteOne({ _id: new ObjectId(id) });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/opponent-clubs/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to delete opponent club." },
      { status: 500 }
    );
  }
}
