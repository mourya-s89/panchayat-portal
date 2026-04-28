import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import connectDB from "@/lib/db";
import AdminEmail from "@/models/AdminEmail";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "admin") {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { email } = await req.json();
    if (!email || !email.includes("@")) {
      return NextResponse.json({ success: false, error: "Invalid email" }, { status: 400 });
    }

    await connectDB();
    
    // Check if it already exists
    const existing = await AdminEmail.findOne({ email });
    if (existing) {
      return NextResponse.json({ success: false, error: "Email is already an admin" }, { status: 400 });
    }

    await AdminEmail.create({ email });

    return NextResponse.json({ success: true, message: "Admin added successfully" });
  } catch (error) {
    return NextResponse.json({ success: false, error: "Server error" }, { status: 500 });
  }
}
