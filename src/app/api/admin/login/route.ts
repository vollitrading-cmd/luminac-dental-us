import { NextRequest, NextResponse } from "next/server";
import { signSession, getAdminCookieName } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const { password } = await req.json();
    const expected = process.env.ADMIN_PASSWORD || "admin1234";

    if (password !== expected) {
      return NextResponse.json(
        { error: "Invalid administrator password." },
        { status: 401 }
      );
    }

    const token = signSession(`admin:${Date.now()}`);
    const res = NextResponse.json({ success: true });
    res.cookies.set(getAdminCookieName(), token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 8,
    });
    return res;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}

export async function DELETE() {
  const res = NextResponse.json({ success: true });
  res.cookies.delete(getAdminCookieName());
  return res;
}
