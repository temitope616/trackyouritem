import { Binary, type ShipmentImage } from "@/lib/mongodb";

export const MAX_IMAGE_BYTES = 2.5 * 1024 * 1024;

const DATA_URL = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/;

function matchesSignature(type: string, bytes: Buffer) {
  if (type === "image/jpeg") return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (type === "image/png") return bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  return bytes.subarray(0, 4).toString("ascii") === "RIFF" && bytes.subarray(8, 12).toString("ascii") === "WEBP";
}

/**
 * Turns a base64 data URL sent by the admin dashboard into a stored image.
 * Returns an error message string when the value is not an acceptable image.
 */
export function parseShipmentImage(value: unknown): ShipmentImage | string {
  if (typeof value !== "string") return "Upload the shipment photo as a JPEG, PNG, or WebP image.";
  const match = DATA_URL.exec(value);
  if (!match) return "Upload the shipment photo as a JPEG, PNG, or WebP image.";

  const [, contentType, base64] = match;
  const bytes = Buffer.from(base64, "base64");
  if (!bytes.length) return "The shipment photo is empty.";
  if (bytes.length > MAX_IMAGE_BYTES) return "The shipment photo must be smaller than 2.5 MB.";
  if (!matchesSignature(contentType, bytes)) return "The shipment photo file is not a valid image.";

  return { data: new Binary(bytes), content_type: contentType, updated_at: new Date() };
}
