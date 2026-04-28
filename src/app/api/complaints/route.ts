import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Complaint from "@/models/Complaint";

export const dynamic = "force-dynamic";

// GET all complaints
export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");
    
    const query = userId ? { userId } : {};
    const complaints = await Complaint.find(query).sort({ createdAt: -1 });
    return NextResponse.json({ success: true, data: complaints });
  } catch (error) {
    return NextResponse.json({ success: false, error: "Server error" }, { status: 500 });
  }
}

// POST create complaint
export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();

    const complaint = await Complaint.create({
      ...body,
      timeline: [{
        status: "Pending",
        date: new Date(),
        description: `Complaint registered by ${body.userName || "Citizen"}.`
      }]
    });

    return NextResponse.json({ success: true, data: complaint }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}
