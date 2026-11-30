import { NextRequest, NextResponse } from "next/server";
import {
  createSignedOtpToken,
  dispatchOtp,
  generateOtpCode,
  isValidBdPhone,
  isValidEmail,
  maskDestination,
  normalizeBdPhone,
  OtpChannel,
} from "@/lib/otpService";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const rawDest = String(body.destination || body.phone || body.email || "").trim();
    let channel: OtpChannel = body.channel === "email" ? "email" : "phone";

    // Auto-detect channel if caller didn't explicitly lock it
    if (!body.channel) {
      channel = rawDest.includes("@") ? "email" : "phone";
    }

    let normalizedDest = rawDest;
    if (channel === "phone") {
      if (!isValidBdPhone(rawDest)) {
        return NextResponse.json(
          { ok: false, error: "Please enter a valid 11-digit Bangladesh mobile number (01XXXXXXXXX)." },
          { status: 400 }
        );
      }
      normalizedDest = normalizeBdPhone(rawDest);
    } else {
      if (!isValidEmail(rawDest)) {
        return NextResponse.json(
          { ok: false, error: "Please enter a valid email address (e.g. you@gmail.com)." },
          { status: 400 }
        );
      }
      normalizedDest = rawDest.toLowerCase();
    }

    const code = generateOtpCode();
    const { token: otpToken, expiresIn } = createSignedOtpToken({
      scope: "customer",
      channel,
      destination: normalizedDest,
      code,
      ttlSeconds: 300,
    });

    const delivery = await dispatchOtp({
      channel,
      destination: normalizedDest,
      code,
      scope: "customer",
    });

    if (delivery.error) {
      return NextResponse.json(
        { ok: false, error: delivery.error },
        { status: 502 }
      );
    }

    const masked = maskDestination(channel, normalizedDest);

    return NextResponse.json({
      ok: true,
      channel,
      destination: normalizedDest,
      maskedDestination: masked,
      otpToken,
      expiresIn,
      resendAfter: 60,
      deliveryMode: delivery.deliveryMode,
      provider: delivery.provider,
      // Only return demoOtp when no real Email/SMS credentials are configured yet
      ...(delivery.deliveryMode === "sandbox" ? { demoOtp: code } : {}),
      message:
        delivery.deliveryMode === "live"
          ? `Real 6-digit OTP sent to ${masked} via ${delivery.provider}.`
          : `6-digit OTP generated for ${masked} (Sandbox Preview).`,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Unable to send OTP right now. Please try again." },
      { status: 500 }
    );
  }
}
