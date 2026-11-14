import { NextResponse } from "next/server";
import { hasAdminSession } from "@/lib/admin-session";
import { errorResponse } from "@/lib/http";
import { getSiteSettings } from "@/lib/mongodb";
import { normalizeUsPhoneNumber } from "@/lib/support-phone";

export async function GET() {
  if (!(await hasAdminSession())) return NextResponse.json({ error: "Admin sign-in required." }, { status: 401 });

  try {
    const settings = await (await getSiteSettings()).findOne({ _id: "public" });
    return NextResponse.json({ phone: settings?.customer_service_phone || "" });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PATCH(request: Request) {
  if (!(await hasAdminSession())) return NextResponse.json({ error: "Admin sign-in required." }, { status: 401 });

  try {
    const body = await request.json();
    if (!body || typeof body !== "object" || Array.isArray(body) || typeof body.phone !== "string") {
      return NextResponse.json({ error: "Enter a US customer service phone number." }, { status: 400 });
    }
    const phone = normalizeUsPhoneNumber(body.phone);
    if (!phone) {
      return NextResponse.json({ error: "Enter a valid 10-digit US phone number, with an optional +1 country code." }, { status: 400 });
    }

    await (await getSiteSettings()).updateOne(
      { _id: "public" },
      { $set: { customer_service_phone: phone, updated_at: new Date() } },
      { upsert: true }
    );
    return NextResponse.json({ phone });
  } catch (error) {
    return errorResponse(error);
  }
}
