import { Binary, MongoClient, ObjectId, type Collection, type Db } from "mongodb";
import type { Checkpoint, Shipment, ShipmentStatus, SupportRequest } from "@/lib/types";

type CheckpointDocument = {
  _id: ObjectId;
  location: string;
  status_description: string;
  timestamp: Date;
};

export type ShipmentImage = {
  /** Omitted when the document is loaded with SHIPMENT_PROJECTION. */
  data?: Binary;
  content_type: string;
  updated_at: Date;
};

export type ShipmentDocument = {
  tracking_id: string;
  recipient_name: string;
  delivery_address: string;
  origin_address: string;
  status: ShipmentStatus;
  pause_reason: string | null;
  estimated_delivery: Date | null;
  created_at: Date;
  image?: ShipmentImage | null;
  shipment_checkpoints: CheckpointDocument[];
};

/** Leaves the image bytes out of shipment reads; images are served by their own route. */
export const SHIPMENT_PROJECTION = { "image.data": 0 } as const;

type SupportRequestDocument = {
  name: string;
  email: string;
  tracking_id: string;
  message: string;
  created_at: Date;
};

type SiteSettingsDocument = {
  _id: "public";
  customer_service_phone: string;
  customer_service_email?: string;
  customer_service_phone_code?: string;
  updated_at: Date;
};

type MongoGlobals = typeof globalThis & {
  parcelPilotMongoClient?: MongoClient;
  parcelPilotMongoDb?: Promise<Db>;
};

const mongoGlobals = globalThis as MongoGlobals;

export async function getMongoDb(): Promise<Db> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MongoDB is not configured. Set MONGODB_URI in your environment.");
  }

  if (!mongoGlobals.parcelPilotMongoClient) {
    mongoGlobals.parcelPilotMongoClient = new MongoClient(uri);
  }

  if (!mongoGlobals.parcelPilotMongoDb) {
    const databaseName = process.env.MONGODB_DB || "parcelpilot";
    mongoGlobals.parcelPilotMongoDb = mongoGlobals.parcelPilotMongoClient
      .connect()
      .then((client) => client.db(databaseName))
      .catch((error: unknown) => {
        mongoGlobals.parcelPilotMongoDb = undefined;
        mongoGlobals.parcelPilotMongoClient = undefined;
        throw error;
      });
  }

  return mongoGlobals.parcelPilotMongoDb;
}

export async function getShipments(): Promise<Collection<ShipmentDocument>> {
  const collection = (await getMongoDb()).collection<ShipmentDocument>("shipments");
  await collection.createIndex({ tracking_id: 1 }, { unique: true });
  return collection;
}

export async function getSupportRequests(): Promise<Collection<SupportRequestDocument>> {
  return (await getMongoDb()).collection<SupportRequestDocument>("support_requests");
}

export function serializeSupportRequest(
  document: SupportRequestDocument & { _id: ObjectId }
): SupportRequest {
  return {
    id: document._id.toHexString(),
    name: document.name,
    email: document.email,
    tracking_id: document.tracking_id,
    message: document.message,
    created_at: isoDate(document.created_at) || "",
  };
}

export async function getSiteSettings(): Promise<Collection<SiteSettingsDocument>> {
  return (await getMongoDb()).collection<SiteSettingsDocument>("site_settings");
}

function isoDate(value: Date | string | null): string | null {
  if (value === null) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

export function serializeShipment(
  document: ShipmentDocument & { _id: ObjectId }
): Shipment {
  const checkpoints: Checkpoint[] = document.shipment_checkpoints.map((checkpoint) => ({
    id: checkpoint._id.toHexString(),
    shipment_id: document._id.toHexString(),
    location: checkpoint.location,
    status_description: checkpoint.status_description,
    timestamp: isoDate(checkpoint.timestamp) || "",
  }));

  return {
    id: document._id.toHexString(),
    tracking_id: document.tracking_id,
    recipient_name: document.recipient_name,
    delivery_address: document.delivery_address,
    origin_address: document.origin_address,
    status: document.status,
    pause_reason: document.pause_reason,
    estimated_delivery: isoDate(document.estimated_delivery),
    created_at: isoDate(document.created_at) || "",
    image_url: document.image
      ? `/api/shipments/${encodeURIComponent(document.tracking_id)}/image?v=${new Date(document.image.updated_at).getTime()}`
      : null,
    shipment_checkpoints: checkpoints,
  };
}

export function newObjectId(): ObjectId {
  return new ObjectId();
}

export { Binary, ObjectId };
