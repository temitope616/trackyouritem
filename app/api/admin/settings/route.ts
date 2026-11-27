import { NextResponse } from "next/server";
import { hasAdminSession } from "@/lib/admin-session";
import { errorResponse } from "@/lib/http";
import { getSiteSettings } from "@/lib/mongodb";
import { buildPhoneNumber, isEmailAddress } from "@/lib/support-phone";

export async function GET() {
  if (!(await hasAdminSession())) return NextResponse.json({ error: "Admin sign-in required." }, { status: 401 });

  try {
    const settings = await (await getSiteSettings()).findOne({ _id: "public" });
    return NextResponse.json({
      phone: settings?.customer_service_phone || "",
      email: settings?.customer_service_email || "",
      phone_code: settings?.customer_service_phone_code || "",
    });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PATCH(request: Request) {
  if (!(await hasAdminSession())) return NextResponse.json({ error: "Admin sign-in required." }, { status: 401 });

  try {
    const body = await request.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ error: "Settings must be sent as an object." }, { status: 400 });
    }

    const countryCode = typeof body.country_code === "string" ? body.country_code : "";
    const localNumber = typeof body.local_number === "string" ? body.local_number : "";
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";

    let phone = "";
    if (localNumber.trim()) {
      const built = buildPhoneNumber(countryCode, localNumber);
      if (!built) {
        return NextResponse.json({ error: "Enter a valid phone number for the selected country code." }, { status: 400 });
      }
      phone = built;
    }
    if (email && !isEmailAddress(email)) {
      return NextResponse.json({ error: "Enter a valid email address, for example support@gmail.com." }, { status: 400 });
    }
    if (!phone && !email) {
      return NextResponse.json({ error: "Add a phone number, an email address, or both." }, { status: 400 });
    }

    const phoneCode = phone ? countryCode.replace(/\D/g, "") : "";
    await (await getSiteSettings()).updateOne(
      { _id: "public" },
      { $set: { customer_service_phone: phone, customer_service_phone_code: phoneCode, customer_service_email: email, updated_at: new Date() } },
      { upsert: true }
    );
    return NextResponse.json({ phone, email, phone_code: phoneCode });
  } catch (error) {
    return errorResponse(error);
  }
}
