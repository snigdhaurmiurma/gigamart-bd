import crypto from "crypto";
import { NextRequest } from "next/server";
import { verifyAdminSessionCookie } from "./otpService";

const AUTH_SECRET =
  process.env.AUTH_SECRET || "gigamart-bd-default-dev-signing-secret-2026";

export const CUSTOMER_COOKIE_NAME = "gm_customer_session";

function signPayload(payloadB64: string): string {
  return crypto
    .createHmac("sha256", AUTH_SECRET)
    .update(payloadB64)
    .digest("base64url");
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  if (!storedHash || !password) return false;
  const parts = storedHash.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") {
    return safeEqual(password, storedHash);
  }
  const [, salt, hashHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return safeEqual(derived, hashHex);
}

export function createCustomerSessionCookie(params: {
  id: string;
  phone: string;
  email: string;
}): string {
  const payload = {
    id: params.id,
    phone: params.phone,
    email: params.email,
    exp: Date.now() + 30 * 24 * 60 * 60 * 1000, // 30 days
  };
  const b64 = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  return `${b64}.${signPayload(b64)}`;
}

export function verifyCustomerSessionCookie(
  cookieVal?: string
): { id: string; phone: string; email: string } | null {
  if (!cookieVal) return null;
  const parts = cookieVal.split(".");
  if (parts.length !== 2) return null;
  const [b64, sig] = parts;
  if (!safeEqual(sig, signPayload(b64))) return null;
  try {
    const parsed = JSON.parse(Buffer.from(b64, "base64url").toString("utf8")) as {
      id: string;
      phone: string;
      email: string;
      exp: number;
    };
    if (!parsed.exp || Date.now() > parsed.exp) return null;
    if (!parsed.id) return null;
    return { id: parsed.id, phone: parsed.phone, email: parsed.email };
  } catch {
    return null;
  }
}

export function createVerifiedOtpProof(params: {
  channel: "phone" | "email";
  destination: string;
}): string {
  const payload = {
    purpose: "otp_verified_proof",
    channel: params.channel,
    destination: params.destination,
    exp: Date.now() + 10 * 60 * 1000, // 10 minutes
  };
  const b64 = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  return `${b64}.${signPayload(b64)}`;
}

export function verifyOtpProof(
  token?: string
): { channel: "phone" | "email"; destination: string } | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [b64, sig] = parts;
  if (!safeEqual(sig, signPayload(b64))) return null;
  try {
    const parsed = JSON.parse(Buffer.from(b64, "base64url").toString("utf8")) as {
      purpose: string;
      channel: "phone" | "email";
      destination: string;
      exp: number;
    };
    if (parsed.purpose !== "otp_verified_proof") return null;
    if (!parsed.exp || Date.now() > parsed.exp) return null;
    return { channel: parsed.channel, destination: parsed.destination };
  } catch {
    return null;
  }
}

export function isRequestHttps(req: NextRequest): boolean {
  return (
    req.nextUrl.protocol === "https:" ||
    req.headers.get("x-forwarded-proto") === "https"
  );
}

export function requireAdmin(req: NextRequest) {
  const cookieVal = req.cookies.get("gm_admin_session")?.value;
  return verifyAdminSessionCookie(cookieVal);
}

export function getCustomerSession(req: NextRequest) {
  const cookieVal = req.cookies.get(CUSTOMER_COOKIE_NAME)?.value;
  return verifyCustomerSessionCookie(cookieVal);
}
