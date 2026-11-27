import type { ShipmentStatus } from "@/lib/types";

export const STATUS_SLUG: Record<ShipmentStatus, "transit" | "out" | "hold" | "delivered"> = {
  "In Transit": "transit",
  "Out for Delivery": "out",
  "On Hold / Paused": "hold",
  Delivered: "delivered",
};

export const STATUS_HEADLINE: Record<ShipmentStatus, string> = {
  "In Transit": "On the way",
  "Out for Delivery": "Out for delivery",
  "On Hold / Paused": "Delivery on hold",
  Delivered: "Delivered",
};

export const STATUS_CAPTION: Record<ShipmentStatus, string> = {
  "In Transit": "Your package is moving through our network toward the destination.",
  "Out for Delivery": "Your package is on a local delivery vehicle and should arrive soon.",
  "On Hold / Paused": "Your shipment is temporarily paused. See the details below.",
  Delivered: "Your package has been delivered.",
};

export const STATUS_GUIDE: { status: ShipmentStatus; description: string }[] = [
  { status: "In Transit", description: "The package has been picked up and is moving between our facilities toward its destination." },
  { status: "Out for Delivery", description: "The package is on a local delivery vehicle. Delivery usually happens the same day." },
  { status: "On Hold / Paused", description: "Delivery is temporarily paused, for example for an address issue or customs. The reason appears on the tracking page." },
  { status: "Delivered", description: "The package has been delivered to the recipient address." },
];

/** Formats a date-only value (stored as UTC midnight) without shifting it to the previous day. */
export function formatDeliveryDate(value: string | null, options: Intl.DateTimeFormatOptions) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : new Intl.DateTimeFormat("en-US", { ...options, timeZone: "UTC" }).format(date);
}
