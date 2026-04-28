import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Announcement from "@/models/Announcement";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

// GET /api/announcements — public
export async function GET() {
  try {
    await connectDB();
    const data = await Announcement.find({})
      .sort({ pinned: -1, createdAt: -1 })
      .limit(20)
      .lean();
    return NextResponse.json({ success: true, data });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: "Failed to fetch announcements" },
      { status: 500 }
    );
  }
}

// POST /api/announcements — admin only
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || (session.user as any).role !== "admin") {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { title, body: content, type, eventDate, pinned } = body;

    if (!title?.trim() || !content?.trim()) {
      return NextResponse.json(
        { success: false, error: "Title and body are required" },
        { status: 400 }
      );
    }

    await connectDB();
    const announcement = await Announcement.create({
      title: title.trim(),
      body: content.trim(),
      type: type || "General",
      eventDate: eventDate || undefined,
      pinned: !!pinned,
      createdBy: "Panchayat Admin",
    });

    return NextResponse.json({ success: true, data: announcement }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: "Failed to create announcement" },
      { status: 500 }
    );
  }
}
