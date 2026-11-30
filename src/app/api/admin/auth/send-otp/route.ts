import { NextRequest, NextResponse } from "next/server";
import {
  createSignedOtpToken,
  dispatchOtp,
  generateOtpCode,
  getAdminCredentials,
  maskDestination,
  OtpChannel,
} from "@/lib/otpService";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const channel: OtpChannel = body.channel === "phone" ? "phone" : "email";

    const admin = getAdminCredentials();

    if (!email || !password) {
      return NextResponse.json(
        { ok: false, error: "Admin email and password are required." },
        { status: 400 }
      );
    }

    if (email !== admin.email || password !== admin.password) {
      return NextResponse.json(
        { ok: false, error: "Invalid administrator email or password." },
        { status: 401 }
      );
    }

    const destination = channel === "phone" ? admin.phone : admin.email;
    const code = generateOtpCode();
    const { token: otpToken, expiresIn } = createSignedOtpToken({
      scope: "admin",
      channel,
      destination,
      code,
      ttlSeconds: 300,
    });

    const delivery = await dispatchOtp({
      channel,
      destination,
      code,
      scope: "admin",
    });

    if (delivery.error) {
      return NextResponse.json(
        { ok: false, error: delivery.error },
        { status: 502 }
      );
    }

    const masked = maskDestination(channel, destination);

    return NextResponse.json({
      ok: true,
      channel,
      maskedDestination: masked,
      otpToken,
      expiresIn,
      resendAfter: 60,
      deliveryMode: delivery.deliveryMode,
      provider: delivery.provider,
      ...(delivery.deliveryMode === "sandbox" ? { demoOtp: code } : {}),
      message:
        delivery.deliveryMode === "live"
          ? `Admin 2FA code sent to ${masked} via ${delivery.provider}.`
          : `Admin 2FA code generated for ${masked} (Sandbox Preview).`,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Unable to initiate Admin 2FA verification." },
      { status: 500 }
    );
  }
}
