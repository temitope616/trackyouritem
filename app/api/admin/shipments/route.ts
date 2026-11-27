import { NextResponse } from "next/server";
import { hasAdminSession } from "@/lib/admin-session";
import { errorResponse, isShipmentStatus, isTrackingId } from "@/lib/http";
import { getShipments, newObjectId, serializeShipment, SHIPMENT_PROJECTION, type ShipmentDocument } from "@/lib/mongodb";
import { parseShipmentImage } from "@/lib/shipment-image";

export async function GET() {
  if (!(await hasAdminSession())) return NextResponse.json({ error: "Admin sign-in required." }, { status: 401 });

  try {
    const shipments = await getShipments();
    const documents = await shipments.find({}, { projection: SHIPMENT_PROJECTION }).sort({ created_at: -1 }).toArray();
    return NextResponse.json({ shipments: documents.map(serializeShipment) });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request) {
  if (!(await hasAdminSession())) return NextResponse.json({ error: "Admin sign-in required." }, { status: 401 });

  try {
    const body = await request.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ error: "Shipment details must be sent as an object." }, { status: 400 });
    }
    const requiredFields = ["tracking_id", "recipient_name", "delivery_address", "origin_address"];
    if (requiredFields.some((field) => typeof body[field] !== "string" || !body[field].trim())) {
      return NextResponse.json({ error: "Tracking number, recipient name, and both addresses are required." }, { status: 400 });
    }

    const trackingId = body.tracking_id.trim().toUpperCase();
    if (!isTrackingId(trackingId)) {
      return NextResponse.json({ error: "Tracking numbers must contain 10–50 letters or numbers." }, { status: 400 });
    }

    const status = body.status || "In Transit";
    if (!isShipmentStatus(status)) return NextResponse.json({ error: "Choose a valid shipment status." }, { status: 400 });
    if (status === "On Hold / Paused" && (typeof body.pause_reason !== "string" || !body.pause_reason.trim())) {
      return NextResponse.json({ error: "A pause reason is required when a shipment is on hold." }, { status: 400 });
    }
    if (body.estimated_delivery && Number.isNaN(Date.parse(body.estimated_delivery))) {
      return NextResponse.json({ error: "Enter a valid estimated delivery date." }, { status: 400 });
    }

    let image: ShipmentDocument["image"] = null;
    if (body.image !== undefined && body.image !== null) {
      const parsed = parseShipmentImage(body.image);
      if (typeof parsed === "string") return NextResponse.json({ error: parsed }, { status: 400 });
      image = parsed;
    }

    const shipment: ShipmentDocument = {
      tracking_id: trackingId,
      recipient_name: body.recipient_name.trim(),
      delivery_address: body.delivery_address.trim(),
      origin_address: body.origin_address.trim(),
      estimated_delivery: body.estimated_delivery ? new Date(body.estimated_delivery) : null,
      status,
      pause_reason: status === "On Hold / Paused" ? body.pause_reason.trim() : null,
      created_at: new Date(),
      image,
      shipment_checkpoints: [{
        _id: newObjectId(),
        location: body.origin_address.trim(),
        status_description: "Shipment information received",
        timestamp: new Date(),
      }],
    };

    try {
      const result = await (await getShipments()).insertOne(shipment);
      return NextResponse.json({ shipment: serializeShipment({ ...shipment, _id: result.insertedId }) }, { status: 201 });
    } catch (error) {
      if (error && typeof error === "object" && "code" in error && error.code === 11000) {
        return NextResponse.json({ error: "That tracking number already exists." }, { status: 409 });
      }
      throw error;
    }
  } catch (error) {
    return errorResponse(error);
  }
}
