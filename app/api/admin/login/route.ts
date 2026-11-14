import { NextResponse } from "next/server";
import { adminCookie, createAdminToken, isValidPasscode } from "@/lib/admin-session";

export async function POST(request: Request) {
  if (!process.env.ADMIN_PASSCODE) {
    return NextResponse.json({ error: "Admin access is not configured. Set ADMIN_PASSCODE on the server." }, { status: 503 });
  }

  let passcode: unknown;
  try {
    ({ passcode } = await request.json());
  } catch {
    return NextResponse.json({ error: "Enter the admin passcode." }, { status: 400 });
  }

  if (typeof passcode !== "string" || !isValidPasscode(passcode)) {
    return NextResponse.json({ error: "That passcode is not correct." }, { status: 401 });
  }

  try {
    const response = NextResponse.json({ authenticated: true });
    response.cookies.set(adminCookie.name, createAdminToken(), {
      httpOnly: true,
      sameSite: "strict",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: adminCookie.maxAge,
    });
    return response;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not start an admin session.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
