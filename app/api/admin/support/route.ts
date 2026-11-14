import { NextResponse } from "next/server";
import { hasAdminSession } from "@/lib/admin-session";
import { errorResponse } from "@/lib/http";
import { getSupportRequests, serializeSupportRequest } from "@/lib/mongodb";

export async function GET() {
  if (!(await hasAdminSession())) {
    return NextResponse.json({ error: "Admin sign-in required." }, { status: 401 });
  }

  try {
    const requests = await (await getSupportRequests())
      .find()
      .sort({ created_at: -1 })
      .limit(100)
      .toArray();
    return NextResponse.json({ requests: requests.map(serializeSupportRequest) });
  } catch (error) {
    return errorResponse(error);
  }
}
