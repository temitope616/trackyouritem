import { NextResponse } from "next/server";
import { errorResponse } from "@/lib/http";
import { getSiteSettings } from "@/lib/mongodb";

export async function GET() {
  try {
    const settings = await (await getSiteSettings()).findOne({ _id: "public" });
    return NextResponse.json(
      { phone: settings?.customer_service_phone || "", email: settings?.customer_service_email || "", phone_code: settings?.customer_service_phone_code || "" },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    return errorResponse(error);
  }
}
