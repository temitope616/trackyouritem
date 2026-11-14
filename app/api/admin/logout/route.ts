import { NextResponse } from "next/server";
import { adminCookie } from "@/lib/admin-session";

export async function POST() {
  const response = NextResponse.json({ authenticated: false });
  response.cookies.set(adminCookie.name, "", {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return response;
}
