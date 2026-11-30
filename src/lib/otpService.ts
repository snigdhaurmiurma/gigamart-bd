import crypto from "crypto";
import nodemailer from "nodemailer";

export type OtpChannel = "phone" | "email";
export type OtpScope = "customer" | "admin";

export interface OtpTokenPayload {
  scope: OtpScope;
  channel: OtpChannel;
  destination: string;
  exp: number;
  hash: string;
}

export interface AdminSessionPayload {
  email: string;
  name: string;
  role: "SUPER_ADMIN";
  exp: number;
}

const SECRET =
  process.env.AUTH_SECRET ||
  process.env.OTP_SECRET ||
  "gigamart-bd-local-dev-secret-change-in-vercel-env";

export function normalizeBdPhone(raw: string): string {
  const cleaned = raw.replace(/[\s-]/g, "");
  if (cleaned.startsWith("+880")) return "0" + cleaned.slice(4);
  if (cleaned.startsWith("880")) return "0" + cleaned.slice(3);
  return cleaned;
}

export function isValidBdPhone(raw: string): boolean {
  return /^01[3-9]\d{8}$/.test(normalizeBdPhone(raw));
}

export function isValidEmail(raw: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(raw.trim().toLowerCase());
}

export function maskDestination(channel: OtpChannel, dest: string): string {
  if (channel === "phone") {
    const p = normalizeBdPhone(dest);
    return `+88${p.slice(0, 3)}****${p.slice(-4)}`;
  }
  const [local, domain] = dest.trim().toLowerCase().split("@");
  if (!domain) return dest;
  const visible = local.slice(0, Math.min(2, local.length));
  return `${visible}***@${domain}`;
}

function hmacSign(data: string): string {
  return crypto.createHmac("sha256", SECRET).update(data).digest("base64url");
}

function hashOtp(scope: OtpScope, destination: string, code: string, exp: number): string {
  return crypto
    .createHmac("sha256", SECRET)
    .update(`${scope}:${destination.toLowerCase()}:${code}:${exp}`)
    .digest("hex");
}

export function generateOtpCode(): string {
  return String(crypto.randomInt(100000, 1000000));
}

export function createSignedOtpToken(params: {
  scope: OtpScope;
  channel: OtpChannel;
  destination: string;
  code: string;
  ttlSeconds?: number;
}): { token: string; expiresIn: number } {
  const ttlSeconds = params.ttlSeconds ?? 300; // 5 minutes
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
  const dest =
    params.channel === "phone"
      ? normalizeBdPhone(params.destination)
      : params.destination.trim().toLowerCase();

  const payload: OtpTokenPayload = {
    scope: params.scope,
    channel: params.channel,
    destination: dest,
    exp,
    hash: hashOtp(params.scope, dest, params.code, exp),
  };

  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = hmacSign(encoded);
  return { token: `${encoded}.${sig}`, expiresIn: ttlSeconds };
}

export function verifySignedOtpToken(params: {
  token: string;
  scope: OtpScope;
  code: string;
}): { ok: boolean; error?: string; channel?: OtpChannel; destination?: string } {
  const parts = params.token.split(".");
  if (parts.length !== 2) {
    return { ok: false, error: "Invalid or missing verification session. Please request a new OTP." };
  }
  const [encoded, sig] = parts;
  const expectedSig = hmacSign(encoded);

  const sigBuf = Buffer.from(sig);
  const expSigBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expSigBuf.length || !crypto.timingSafeEqual(sigBuf, expSigBuf)) {
    return { ok: false, error: "Verification token tampered or expired. Please request a new OTP." };
  }

  let payload: OtpTokenPayload;
  try {
    payload = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8"));
  } catch {
    return { ok: false, error: "Malformed verification token." };
  }

  if (payload.scope !== params.scope) {
    return { ok: false, error: "This OTP belongs to a different portal. Please request a fresh code." };
  }

  if (Math.floor(Date.now() / 1000) > payload.exp) {
    return { ok: false, error: "OTP has expired (5 min limit). Please click Resend Code." };
  }

  const submittedHash = hashOtp(payload.scope, payload.destination, params.code.trim(), payload.exp);
  const hashBuf = Buffer.from(submittedHash);
  const storedBuf = Buffer.from(payload.hash);
  if (hashBuf.length !== storedBuf.length || !crypto.timingSafeEqual(hashBuf, storedBuf)) {
    return { ok: false, error: "Incorrect 6-digit OTP code. Please double-check and try again." };
  }

  return { ok: true, channel: payload.channel, destination: payload.destination };
}

export function createAdminSessionCookie(admin: Omit<AdminSessionPayload, "exp">): string {
  const payload: AdminSessionPayload = {
    ...admin,
    exp: Math.floor(Date.now() / 1000) + 60 * 60 * 12, // 12 hours
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = hmacSign(`admin_sess:${encoded}`);
  return `${encoded}.${sig}`;
}

export function verifyAdminSessionCookie(cookieVal?: string): AdminSessionPayload | null {
  if (!cookieVal) return null;
  const parts = cookieVal.split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expected = hmacSign(`admin_sess:${encoded}`);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

  try {
    const payload = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as AdminSessionPayload;
    if (Math.floor(Date.now() / 1000) > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}

export function getAdminCredentials() {
  return {
    email: (process.env.ADMIN_EMAIL || "admin@gigamartbd.com").trim().toLowerCase(),
    password: process.env.ADMIN_PASSWORD || "Admin@GigaMart2026",
    phone: normalizeBdPhone(process.env.ADMIN_PHONE || "01900112233"),
    name: process.env.ADMIN_NAME || "GigaMart Super Admin",
  };
}

export function getIntegrationStatus() {
  const emailLive = Boolean(
    process.env.RESEND_API_KEY || (process.env.SMTP_USER && process.env.SMTP_PASS)
  );
  const smsLive = Boolean(
    (process.env.BULKSMSBD_API_KEY && process.env.BULKSMSBD_SENDER_ID) ||
      (process.env.TWILIO_ACCOUNT_SID &&
        process.env.TWILIO_AUTH_TOKEN &&
        process.env.TWILIO_FROM_NUMBER)
  );
  const sslcommerzLive = Boolean(process.env.SSLCZ_STORE_ID && process.env.SSLCZ_STORE_PASSWD);
  return {
    emailOtpProvider: process.env.RESEND_API_KEY
      ? "Resend Live"
      : process.env.SMTP_USER && process.env.SMTP_PASS
      ? "SMTP Live"
      : "Sandbox Preview",
    smsOtpProvider:
      process.env.BULKSMSBD_API_KEY && process.env.BULKSMSBD_SENDER_ID
        ? "BulkSMSBD Live"
        : process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN
        ? "Twilio Live"
        : "Sandbox Preview",
    emailLive,
    smsLive,
    sslcommerzLive,
  };
}

function buildOtpHtmlEmail(code: string, scope: OtpScope): string {
  const heading =
    scope === "admin"
      ? "GigaMart BD Admin Security Verification"
      : "Your GigaMart BD Verification Code";
  const accent = scope === "admin" ? "#0e7a40" : "#f85606";

  return `
    <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 520px; margin: 0 auto; border: 1px solid #eceef2; border-radius: 12px; overflow: hidden; background: #ffffff;">
      <div style="background: linear-gradient(90deg, #f85606 0%, #0e7a40 100%); padding: 18px 24px; color: #ffffff;">
        <h2 style="margin: 0; font-size: 18px; letter-spacing: 0.02em;">GigaMart BD</h2>
        <div style="font-size: 12px; opacity: 0.92;">Smart Shopping || Fast &amp; Easy</div>
      </div>
      <div style="padding: 26px 24px; color: #212121;">
        <h3 style="margin: 0 0 10px; font-size: 17px;">${heading}</h3>
        <p style="margin: 0 0 18px; font-size: 14px; color: #4b5563; line-height: 1.55;">
          Use the 6-digit one-time verification code below to continue. This code expires in <strong>5 minutes</strong>.
        </p>
        <div style="background: #f8fafc; border: 2px dashed ${accent}; border-radius: 10px; padding: 16px; text-align: center; margin-bottom: 18px;">
          <span style="font-size: 32px; font-weight: 800; letter-spacing: 10px; color: ${accent};">${code}</span>
        </div>
        <p style="margin: 0; font-size: 12px; color: #6b7280;">
          Never share this OTP with anyone. If you did not request this code, you can safely ignore this email.
        </p>
      </div>
    </div>
  `;
}

export async function dispatchOtp(params: {
  channel: OtpChannel;
  destination: string;
  code: string;
  scope: OtpScope;
}): Promise<{
  deliveryMode: "live" | "sandbox";
  provider: string;
  error?: string;
}> {
  const { channel, destination, code, scope } = params;
  const label = scope === "admin" ? "GigaMart Admin 2FA" : "GigaMart BD";

  if (channel === "email") {
    const subject =
      scope === "admin"
        ? `[Admin 2FA] Your GigaMart BD security code: ${code}`
        : `Your GigaMart BD verification code: ${code}`;
    const html = buildOtpHtmlEmail(code, scope);

    // 1. Resend API (Real Email Delivery)
    if (process.env.RESEND_API_KEY) {
      const from = process.env.EMAIL_FROM || "GigaMart BD <onboarding@resend.dev>";
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from,
          to: [destination],
          subject,
          html,
        }),
      });
      if (!res.ok) {
        const errText = await res.text();
        return {
          deliveryMode: "live",
          provider: "Resend",
          error: `Email delivery failed via Resend: ${errText.slice(0, 140)}`,
        };
      }
      return { deliveryMode: "live", provider: "Resend Email" };
    }

    // 2. SMTP / Gmail App Password via Nodemailer (Real Email Delivery)
    if (process.env.SMTP_USER && process.env.SMTP_PASS) {
      const host = process.env.SMTP_HOST || "smtp.gmail.com";
      const port = Number(process.env.SMTP_PORT || 465);
      const transporter = nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });
      await transporter.sendMail({
        from: process.env.EMAIL_FROM || `"GigaMart BD" <${process.env.SMTP_USER}>`,
        to: destination,
        subject,
        text: `${label} verification code: ${code}. Valid for 5 minutes.`,
        html,
      });
      return { deliveryMode: "live", provider: "SMTP Email" };
    }

    return { deliveryMode: "sandbox", provider: "Sandbox Email Preview" };
  }

  // Phone SMS Delivery
  const normalizedPhone = normalizeBdPhone(destination);
  const intlPhone = `+88${normalizedPhone}`;
  const smsBody = `${label}: Your verification code is ${code}. Valid for 5 minutes. Do not share.`;

  // 1. BulkSMSBD (Popular Bangladesh SMS Gateway)
  if (process.env.BULKSMSBD_API_KEY && process.env.BULKSMSBD_SENDER_ID) {
    const query = new URLSearchParams({
      api_key: process.env.BULKSMSBD_API_KEY,
      type: "text",
      number: `88${normalizedPhone}`,
      senderid: process.env.BULKSMSBD_SENDER_ID,
      message: smsBody,
    });
    const res = await fetch(`http://bulksmsbd.net/api/smsapi?${query.toString()}`);
    if (!res.ok) {
      return {
        deliveryMode: "live",
        provider: "BulkSMSBD",
        error: "SMS gateway returned an error. Please try Email OTP or retry.",
      };
    }
    return { deliveryMode: "live", provider: "BulkSMSBD SMS" };
  }

  // 2. Twilio SMS
  if (
    process.env.TWILIO_ACCOUNT_SID &&
    process.env.TWILIO_AUTH_TOKEN &&
    process.env.TWILIO_FROM_NUMBER
  ) {
    const authHeader = Buffer.from(
      `${process.env.TWILIO_ACCOUNT_SID}:${process.env.TWILIO_AUTH_TOKEN}`
    ).toString("base64");
    const form = new URLSearchParams({
      To: intlPhone,
      From: process.env.TWILIO_FROM_NUMBER,
      Body: smsBody,
    });
    const res = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${process.env.TWILIO_ACCOUNT_SID}/Messages.json`,
      {
        method: "POST",
        headers: {
          Authorization: `Basic ${authHeader}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: form.toString(),
      }
    );
    if (!res.ok) {
      return {
        deliveryMode: "live",
        provider: "Twilio",
        error: "Twilio SMS failed. Please verify your number or use Email OTP.",
      };
    }
    return { deliveryMode: "live", provider: "Twilio SMS" };
  }

  return { deliveryMode: "sandbox", provider: "Sandbox SMS Preview" };
}
