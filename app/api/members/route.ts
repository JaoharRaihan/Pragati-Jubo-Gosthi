import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { ensureSeedData, getDb } from "@/lib/mongodb";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { revalidateClubPaths } from "@/lib/revalidateClub";
import type { ClubMember } from "@/lib/types";

export async function GET() {
  try {
    await ensureSeedData();
    const authed = await isAdminAuthenticated();
    const db = await getDb();

    if (authed) {
      const docs = await db
        .collection("members")
        .find({})
        .sort({ status: -1, createdAt: -1 })
        .toArray();
      return NextResponse.json({
        members: docs.map((d) => ({ ...d, _id: d._id.toString() })),
      });
    }

    const docs = await db
      .collection("members")
      .find({ status: "approved" })
      .project({
        nidNumber: 0,
        mobileNumber: 0,
        fatherOrHusbandName: 0,
        motherName: 0,
        permanentAddress: 0,
        presentAddress: 0,
        dateOfBirth: 0,
      })
      .sort({ createdAt: 1 })
      .toArray();

    return NextResponse.json({
      members: docs.map((d) => ({ ...d, _id: d._id.toString() })),
    });
  } catch (err) {
    console.error("GET /api/members error:", err);
    return NextResponse.json(
      { error: "Failed to load members." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const authed = await isAdminAuthenticated();
    if (!authed) {
      const ip = getClientIp(req.headers);
      if (!checkRateLimit(`member-apply:${ip}`, 5, 10 * 60 * 1000)) {
        return NextResponse.json(
          { error: "Too many applications submitted. Please try again later." },
          { status: 429 }
        );
      }
    }
    const body = await req.json();

    if (!body?.fullName) {
      return NextResponse.json(
        { error: "Full name is required." },
        { status: 400 }
      );
    }

    const db = await getDb();
    const count = await db.collection("members").countDocuments();
    const generatedSerial = `PJG-${String(count + 1).padStart(3, "0")}`;

    const isAdminCreate = authed && body.status === "approved";

    const member: Omit<ClubMember, "_id"> = {
      serialNo: String(body.serialNo || generatedSerial).trim(),
      fullName: String(body.fullName).trim(),
      fullNameBn: body.fullNameBn ? String(body.fullNameBn).trim() : "",
      fatherOrHusbandName: String(body.fatherOrHusbandName || "").trim(),
      motherName: String(body.motherName || "").trim(),
      dateOfBirth: String(body.dateOfBirth || "").trim(),
      nidNumber: String(body.nidNumber || "").trim(),
      mobileNumber: String(body.mobileNumber || "").trim(),
      permanentAddress: String(body.permanentAddress || "").trim(),
      presentAddress: String(body.presentAddress || "").trim(),
      membershipType:
        body.membershipType === "General Member (সাধারণ সদস্য)"
          ? "General Member (সাধারণ সদস্য)"
          : "Lifetime Member (আজীবন সদস্য)",
      feeAmount: String(body.feeAmount || "500").trim(),
      tier: isAdminCreate && body.tier ? body.tier : "member",
      designation:
        isAdminCreate && body.designation
          ? String(body.designation).trim()
          : body.membershipType === "General Member (সাধারণ সদস্য)"
          ? "General Member (সাধারণ সদস্য)"
          : "Lifetime Member (আজীবন সদস্য)",
      designationBn: body.designationBn ? String(body.designationBn).trim() : "",
      bio: isAdminCreate && body.bio ? String(body.bio).trim() : "",
      facebookUrl:
        isAdminCreate && body.facebookUrl ? String(body.facebookUrl).trim() : "",
      whatsappUrl:
        isAdminCreate && body.whatsappUrl ? String(body.whatsappUrl).trim() : "",
      status: isAdminCreate ? "approved" : "pending",
      photoUrl: String(body.photoUrl || "/images/gallery/image_5.png").trim(),
      createdAt: new Date().toISOString(),
    };

    const result = await db.collection("members").insertOne(member);
    if (isAdminCreate) revalidateClubPaths();
    return NextResponse.json(
      {
        member: { ...member, _id: result.insertedId.toString() },
        message: isAdminCreate
          ? "Member added to club directory."
          : "Application submitted! Pending admin approval.",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/members error:", err);
    return NextResponse.json(
      { error: "Failed to submit membership form." },
      { status: 500 }
    );
  }
}
