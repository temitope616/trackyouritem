import { NextResponse } from "next/server";
import type { UpdateFilter } from "mongodb";
import { hasAdminSession } from "@/lib/admin-session";
import { errorResponse, isShipmentStatus } from "@/lib/http";
import { getShipments, ObjectId, serializeShipment, type ShipmentDocument } from "@/lib/mongodb";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await hasAdminSession())) return NextResponse.json({ error: "Admin sign-in required." }, { status: 401 });

  try {
    const { id } = await params;
    const body = await request.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ error: "Shipment changes must be sent as an object." }, { status: 400 });
    }
    if (!ObjectId.isValid(id)) return NextResponse.json({ error: "Shipment not found." }, { status: 404 });
    const shipments = await getShipments();
    const shipmentId = new ObjectId(id);
    const current = await shipments.findOne({ _id: shipmentId });
    if (!current) return NextResponse.json({ error: "Shipment not found." }, { status: 404 });

    const updates: Partial<Pick<ShipmentDocument, "status" | "pause_reason">> = {};
    if (body.status !== undefined) {
      if (!isShipmentStatus(body.status)) return NextResponse.json({ error: "Choose a valid shipment status." }, { status: 400 });
      if (body.status === "On Hold / Paused" && (typeof body.pause_reason !== "string" || !body.pause_reason.trim())) {
        return NextResponse.json({ error: "A pause reason is required when a shipment is on hold." }, { status: 400 });
      }
      updates.status = body.status;
      updates.pause_reason = body.status === "On Hold / Paused" ? body.pause_reason.trim() : null;
    }

    if (body.checkpoint !== undefined) {
      if (
        !body.checkpoint ||
        typeof body.checkpoint.location !== "string" ||
        !body.checkpoint.location.trim() ||
        typeof body.checkpoint.status_description !== "string" ||
        !body.checkpoint.status_description.trim()
      ) {
        return NextResponse.json({ error: "Checkpoint location and update are required." }, { status: 400 });
      }
    }

    const mongoUpdate: UpdateFilter<ShipmentDocument> = {};
    if (Object.keys(updates).length) mongoUpdate.$set = updates;
    if (body.checkpoint !== undefined) {
      mongoUpdate.$push = {
        shipment_checkpoints: {
          _id: new ObjectId(),
          location: body.checkpoint.location.trim(),
          status_description: body.checkpoint.status_description.trim(),
          timestamp: new Date(),
        },
      };
    }
    if (mongoUpdate.$set || mongoUpdate.$push) await shipments.updateOne({ _id: shipmentId }, mongoUpdate);

    const updated = await shipments.findOne({ _id: shipmentId });
    if (!updated) throw new Error("Shipment was updated, but could not be loaded.");
    const shipment = serializeShipment(updated);
    return NextResponse.json({ shipment, checkpoints: shipment.shipment_checkpoints });
  } catch (error) {
    return errorResponse(error);
  }
}
