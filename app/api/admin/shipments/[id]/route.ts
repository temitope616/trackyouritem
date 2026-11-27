import { NextResponse } from "next/server";
import type { UpdateFilter } from "mongodb";
import { hasAdminSession } from "@/lib/admin-session";
import { errorResponse, isShipmentStatus, isTrackingId } from "@/lib/http";
import { getShipments, ObjectId, serializeShipment, SHIPMENT_PROJECTION, type ShipmentDocument } from "@/lib/mongodb";
import { parseShipmentImage } from "@/lib/shipment-image";

const MAX_TEXT_LENGTH = 500;
const TEXT_FIELDS = {
  recipient_name: "Recipient name",
  delivery_address: "Delivery address",
  origin_address: "Origin address",
} as const;

function badRequest(error: string) {
  return NextResponse.json({ error }, { status: 400 });
}

function isDuplicateKeyError(error: unknown) {
  return Boolean(error && typeof error === "object" && "code" in error && error.code === 11000);
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await hasAdminSession())) return NextResponse.json({ error: "Admin sign-in required." }, { status: 401 });

  try {
    const { id } = await params;
    const body = await request.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return badRequest("Shipment changes must be sent as an object.");
    }
    if (!ObjectId.isValid(id)) return NextResponse.json({ error: "Shipment not found." }, { status: 404 });
    const shipments = await getShipments();
    const shipmentId = new ObjectId(id);
    const current = await shipments.findOne({ _id: shipmentId }, { projection: SHIPMENT_PROJECTION });
    if (!current) return NextResponse.json({ error: "Shipment not found." }, { status: 404 });

    const updates: Partial<ShipmentDocument> = {};

    if (body.tracking_id !== undefined) {
      const trackingId = typeof body.tracking_id === "string" ? body.tracking_id.trim().toUpperCase() : "";
      if (!isTrackingId(trackingId)) return badRequest("Tracking numbers must contain 10–50 letters or numbers.");
      updates.tracking_id = trackingId;
    }

    for (const [field, label] of Object.entries(TEXT_FIELDS) as [keyof typeof TEXT_FIELDS, string][]) {
      if (body[field] === undefined) continue;
      const value = typeof body[field] === "string" ? body[field].trim() : "";
      if (!value) return badRequest(`${label} is required.`);
      if (value.length > MAX_TEXT_LENGTH) return badRequest(`${label} must be ${MAX_TEXT_LENGTH} characters or fewer.`);
      updates[field] = value;
    }

    if (body.estimated_delivery !== undefined) {
      if (body.estimated_delivery === null || body.estimated_delivery === "") {
        updates.estimated_delivery = null;
      } else if (typeof body.estimated_delivery !== "string" || Number.isNaN(Date.parse(body.estimated_delivery))) {
        return badRequest("Enter a valid estimated delivery date.");
      } else {
        updates.estimated_delivery = new Date(body.estimated_delivery);
      }
    }

    if (body.status !== undefined) {
      if (!isShipmentStatus(body.status)) return badRequest("Choose a valid shipment status.");
      if (body.status === "On Hold / Paused" && (typeof body.pause_reason !== "string" || !body.pause_reason.trim())) {
        return badRequest("A pause reason is required when a shipment is on hold.");
      }
      updates.status = body.status;
      updates.pause_reason = body.status === "On Hold / Paused" ? body.pause_reason.trim() : null;
    }

    if (body.image !== undefined) {
      if (body.image === null) {
        updates.image = null;
      } else {
        const parsed = parseShipmentImage(body.image);
        if (typeof parsed === "string") return badRequest(parsed);
        updates.image = parsed;
      }
    }

    if (body.checkpoint !== undefined) {
      if (
        !body.checkpoint ||
        typeof body.checkpoint.location !== "string" ||
        !body.checkpoint.location.trim() ||
        typeof body.checkpoint.status_description !== "string" ||
        !body.checkpoint.status_description.trim()
      ) {
        return badRequest("Checkpoint location and update are required.");
      }
    }

    let removeCheckpointId: ObjectId | null = null;
    if (body.remove_checkpoint_id !== undefined) {
      if (typeof body.remove_checkpoint_id !== "string" || !ObjectId.isValid(body.remove_checkpoint_id)) {
        return badRequest("That checkpoint could not be found.");
      }
      if (body.checkpoint !== undefined) return badRequest("Add and remove checkpoints in separate saves.");
      removeCheckpointId = new ObjectId(body.remove_checkpoint_id);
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
    if (removeCheckpointId) mongoUpdate.$pull = { shipment_checkpoints: { _id: removeCheckpointId } };

    if (mongoUpdate.$set || mongoUpdate.$push || mongoUpdate.$pull) {
      try {
        await shipments.updateOne({ _id: shipmentId }, mongoUpdate);
      } catch (error) {
        if (isDuplicateKeyError(error)) {
          return NextResponse.json({ error: "Another shipment already uses that tracking number." }, { status: 409 });
        }
        throw error;
      }
    }

    const updated = await shipments.findOne({ _id: shipmentId }, { projection: SHIPMENT_PROJECTION });
    if (!updated) throw new Error("Shipment was updated, but could not be loaded.");
    const shipment = serializeShipment(updated);
    return NextResponse.json({ shipment, checkpoints: shipment.shipment_checkpoints });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await hasAdminSession())) return NextResponse.json({ error: "Admin sign-in required." }, { status: 401 });

  try {
    const { id } = await params;
    if (!ObjectId.isValid(id)) return NextResponse.json({ error: "Shipment not found." }, { status: 404 });
    const result = await (await getShipments()).deleteOne({ _id: new ObjectId(id) });
    if (!result.deletedCount) return NextResponse.json({ error: "Shipment not found." }, { status: 404 });
    return NextResponse.json({ deleted: true });
  } catch (error) {
    return errorResponse(error);
  }
}
