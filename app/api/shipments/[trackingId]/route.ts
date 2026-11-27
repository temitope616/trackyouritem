import { NextResponse } from "next/server";
import { errorResponse, isTrackingId } from "@/lib/http";
import { getShipments, serializeShipment, SHIPMENT_PROJECTION } from "@/lib/mongodb";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ trackingId: string }> }
) {
  try {
    const { trackingId } = await params;
    const normalizedId = trackingId.trim().toUpperCase();
    if (!isTrackingId(normalizedId)) {
      return NextResponse.json({ error: "Enter a valid tracking number." }, { status: 400 });
    }
    const document = await (await getShipments()).findOne({ tracking_id: normalizedId }, { projection: SHIPMENT_PROJECTION });
    if (!document) return NextResponse.json({ error: "We couldn't find a shipment with that tracking number." }, { status: 404 });

    const shipment = serializeShipment(document);
    return NextResponse.json({ shipment, checkpoints: shipment.shipment_checkpoints });
  } catch (error) {
    return errorResponse(error);
  }
}
