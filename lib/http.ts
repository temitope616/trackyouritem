import { NextResponse } from "next/server";
import type { ShipmentStatus } from "@/lib/types";

export function errorResponse(error: unknown) {
  const message = error instanceof Error ? error.message : "An unexpected error occurred.";
  const mongoTlsFailure = error instanceof Error &&
    error.name === "MongoServerSelectionError" &&
    /SSL|TLS|certificate|handshake|alert/i.test(`${error.message} ${error.cause instanceof Error ? error.cause.message : ""}`);

  if (mongoTlsFailure) {
    return NextResponse.json({
      error: "MongoDB rejected the secure TLS connection before a shipment could be saved. Check that MONGODB_URI is the current cluster’s mongodb+srv:// connection string, that the server’s egress IP is allowed in Atlas Network Access, and that your network or firewall permits MongoDB TLS traffic. Keep TLS certificate verification enabled, then retry.",
    }, { status: 503 });
  }

  const status = message.startsWith("MongoDB is not configured") ? 503 : 500;
  return NextResponse.json({ error: message }, { status });
}

export function isShipmentStatus(value: unknown): value is ShipmentStatus {
  return (
    value === "In Transit" ||
    value === "Out for Delivery" ||
    value === "On Hold / Paused" ||
    value === "Delivered"
  );
}

export function isTrackingId(value: string) {
  return /^[A-Z0-9]{10,50}$/.test(value);
}
