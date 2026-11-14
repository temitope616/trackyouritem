import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "track_admin_session";
const SESSION_LIFETIME_SECONDS = 60 * 60 * 8;

function sessionSecret() {
  return process.env.ADMIN_SESSION_SECRET || process.env.ADMIN_PASSCODE;
}

export function isValidPasscode(candidate: string) {
  const passcode = process.env.ADMIN_PASSCODE;
  if (!passcode) return false;

  const expected = createHmac("sha256", "trackyouritem-passcode").update(passcode).digest();
  const actual = createHmac("sha256", "trackyouritem-passcode").update(candidate).digest();
  return timingSafeEqual(expected, actual);
}

function signature(payload: string, secret: string) {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

export function createAdminToken() {
  const secret = sessionSecret();
  if (!secret) throw new Error("Set ADMIN_SESSION_SECRET or ADMIN_PASSCODE to enable admin access.");

  const payload = `${Date.now()}.${randomBytes(18).toString("base64url")}`;
  return `${payload}.${signature(payload, secret)}`;
}

export function verifyAdminToken(token: string | undefined) {
  const secret = sessionSecret();
  if (!secret || !token) return false;

  const lastSeparator = token.lastIndexOf(".");
  if (lastSeparator < 1) return false;

  const payload = token.slice(0, lastSeparator);
  const suppliedSignature = token.slice(lastSeparator + 1);
  const expectedSignature = signature(payload, secret);
  const supplied = Buffer.from(suppliedSignature);
  const expected = Buffer.from(expectedSignature);

  if (supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) return false;

  const issuedAt = Number(payload.split(".", 1)[0]);
  const ageInSeconds = (Date.now() - issuedAt) / 1000;
  return Number.isFinite(issuedAt) && ageInSeconds >= 0 && ageInSeconds < SESSION_LIFETIME_SECONDS;
}

export async function hasAdminSession() {
  const cookieStore = await cookies();
  return verifyAdminToken(cookieStore.get(COOKIE_NAME)?.value);
}

export const adminCookie = {
  name: COOKIE_NAME,
  maxAge: SESSION_LIFETIME_SECONDS,
};
