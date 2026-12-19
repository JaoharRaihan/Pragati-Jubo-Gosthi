import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { getSquadBanner } from "@/lib/data";
import { getDb } from "@/lib/mongodb";

export async function GET() {
  const banner = await getSquadBanner();
  return NextResponse.json({ banner });
}

export async function POST(req: NextRequest) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const imageUrl = String(body?.imageUrl || "").trim();
    if (!imageUrl) {
      return NextResponse.json(
        { error: "Image URL is required." },
        { status: 400 }
      );
    }

    const payload = {
      key: "squad_banner",
      imageUrl,
      caption: String(body?.caption || "Pragati Jubo Gosthi • Official Club Squad").trim(),
      captionBn: String(body?.captionBn || "প্রগতি যুব গোষ্ঠী • অফিসিয়াল ক্লাব স্কোয়াড").trim(),
      updatedAt: new Date().toISOString(),
    };

    const db = await getDb();
    await db
      .collection("site_settings")
      .updateOne({ key: "squad_banner" }, { $set: payload }, { upsert: true });

    return NextResponse.json({ banner: payload });
  } catch (err) {
    console.error("POST /api/squad-banner error:", err);
    return NextResponse.json(
      { error: "Failed to save squad photo." },
      { status: 500 }
    );
  }
}
