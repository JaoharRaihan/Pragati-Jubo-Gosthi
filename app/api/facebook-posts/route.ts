import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { ensureSeedData, getDb } from "@/lib/mongodb";
import type { FacebookPost, FacebookPostType } from "@/lib/types";

const ALLOWED_TYPES: FacebookPostType[] = [
  "post",
  "video",
  "reel",
  "photo",
  "event",
];

export async function GET() {
  try {
    await ensureSeedData();
    const db = await getDb();
    const docs = await db
      .collection("facebook_posts")
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    const posts = docs.map((d) => ({ ...d, _id: d._id.toString() }));
    return NextResponse.json({ posts });
  } catch (err) {
    console.error("GET /api/facebook-posts error:", err);
    return NextResponse.json(
      { error: "Failed to load Facebook posts." },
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
    const rawUrl = String(body?.url || "").trim();
    const title = String(body?.title || "").trim();

    if (!rawUrl || !title) {
      return NextResponse.json(
        { error: "Facebook URL and title are required." },
        { status: 400 }
      );
    }

    if (!/^https?:\/\/(www\.|m\.|web\.)?(facebook\.com|fb\.watch|fb\.com)\//i.test(rawUrl)) {
      return NextResponse.json(
        { error: "Please enter a valid Facebook URL." },
        { status: 400 }
      );
    }

    const type: FacebookPostType = ALLOWED_TYPES.includes(body?.type)
      ? body.type
      : "post";

    const item: Omit<FacebookPost, "_id"> = {
      url: rawUrl,
      title,
      titleBn: body?.titleBn ? String(body.titleBn).trim() : "",
      type,
      dateLabel: body?.dateLabel ? String(body.dateLabel).trim() : "",
      createdAt: new Date().toISOString(),
    };

    const db = await getDb();
    const result = await db.collection("facebook_posts").insertOne(item);
    return NextResponse.json(
      { post: { ...item, _id: result.insertedId.toString() } },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/facebook-posts error:", err);
    return NextResponse.json(
      { error: "Failed to save Facebook post." },
      { status: 500 }
    );
  }
}
