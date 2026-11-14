import { NextResponse } from "next/server";
import { errorResponse } from "@/lib/http";
import { getSupportRequests } from "@/lib/mongodb";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ error: "Contact details must be sent as an object." }, { status: 400 });
    }
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const trackingId = typeof body.tracking_id === "string" ? body.tracking_id.trim().toUpperCase() : "";
    const message = typeof body.message === "string" ? body.message.trim() : "";

    if (!name || !email || !trackingId || !message) {
      return NextResponse.json({ error: "Name, email, tracking number, and message are required." }, { status: 400 });
    }
    if (name.length > 255 || email.length > 254 || trackingId.length > 50 || message.length > 5000) {
      return NextResponse.json({ error: "One or more fields exceed the allowed length." }, { status: 400 });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
    }
    if (!/^[A-Z0-9]{10,50}$/.test(trackingId)) {
      return NextResponse.json({ error: "Enter a valid tracking number." }, { status: 400 });
    }

    await (await getSupportRequests()).insertOne({
      name,
      email,
      tracking_id: trackingId,
      message,
      created_at: new Date(),
    });

    return NextResponse.json({ submitted: true }, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
