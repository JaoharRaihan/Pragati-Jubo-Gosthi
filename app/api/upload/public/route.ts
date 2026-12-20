import { NextRequest, NextResponse } from "next/server";
import { uploadImageToCloudinary } from "@/lib/cloudinary";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req.headers);
    if (!checkRateLimit(`pub-upload:${ip}`, 10, 10 * 60 * 1000)) {
      return NextResponse.json(
        { error: "Too many uploads. Please try again in a few minutes." },
        { status: 429 }
      );
    }
    const formData = await req.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "No photo file provided." },
        { status: 400 }
      );
    }

    if (!file.type.startsWith("image/")) {
      return NextResponse.json(
        { error: "Only image files are allowed." },
        { status: 400 }
      );
    }

    if (file.size > 2 * 1024 * 1024) {
      return NextResponse.json(
        { error: "Compressed photo must be under 2 MB." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const uploaded = await uploadImageToCloudinary(buffer, "members");

    return NextResponse.json(uploaded, { status: 201 });
  } catch (err) {
    console.error("Public upload error:", err);
    return NextResponse.json(
      { error: "Failed to upload photo." },
      { status: 500 }
    );
  }
}
