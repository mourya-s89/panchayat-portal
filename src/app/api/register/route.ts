import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import connectDB from "@/lib/db";
import User from "@/models/User";

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const { name, phone, password, village } = await req.json();

    if (!name || !phone || !password) {
      return NextResponse.json({ success: false, error: "All fields are required." }, { status: 400 });
    }
    if (phone.length !== 10 || !/^\d+$/.test(phone)) {
      return NextResponse.json({ success: false, error: "Enter a valid 10-digit phone number." }, { status: 400 });
    }
    if (password.length < 6) {
      return NextResponse.json({ success: false, error: "Password must be at least 6 characters." }, { status: 400 });
    }

    const existing = await User.findOne({ phone });
    if (existing) {
      return NextResponse.json({ success: false, error: "This phone number is already registered." }, { status: 409 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({ name, phone, password: hashedPassword, village: village || "", role: "citizen" });
    await user.save();

    return NextResponse.json({ success: true, message: "Account created successfully." }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
