import { NextResponse } from "next/server";
import { errorResponse, isTrackingId } from "@/lib/http";
import { getShipments } from "@/lib/mongodb";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ trackingId: string }> }
) {
  try {
    const { trackingId } = await params;
    const normalizedId = trackingId.trim().toUpperCase();
    if (!isTrackingId(normalizedId)) return NextResponse.json({ error: "Enter a valid tracking number." }, { status: 400 });

    const document = await (await getShipments()).findOne(
      { tracking_id: normalizedId },
      { projection: { image: 1 } }
    );
    const image = document?.image;
    if (!image?.data) return NextResponse.json({ error: "No photo has been added for this shipment." }, { status: 404 });

    // URLs carry a ?v= version that changes whenever the photo is replaced, so the bytes can be cached.
    return new NextResponse(new Uint8Array(image.data.buffer), {
      headers: {
        "Content-Type": image.content_type,
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    return errorResponse(error);
  }
}
