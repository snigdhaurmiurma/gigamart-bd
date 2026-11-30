import { NextRequest, NextResponse } from "next/server";
import { verifySignedOtpToken } from "@/lib/otpService";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const code = String(body.code || "").trim();
    const otpToken = String(body.otpToken || "").trim();

    if (!/^\d{6}$/.test(code)) {
      return NextResponse.json(
        { ok: false, error: "Please enter the full 6-digit verification code." },
        { status: 400 }
      );
    }

    if (!otpToken) {
      return NextResponse.json(
        { ok: false, error: "Verification session expired. Please click Resend Code." },
        { status: 400 }
      );
    }

    const verified = verifySignedOtpToken({
      token: otpToken,
      scope: "customer",
      code,
    });

    if (!verified.ok) {
      return NextResponse.json(
        { ok: false, error: verified.error || "Invalid verification code." },
        { status: 400 }
      );
    }

    return NextResponse.json({
      ok: true,
      verified: true,
      channel: verified.channel,
      destination: verified.destination,
      sessionToken: `gm_cust_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Verification failed. Please retry." },
      { status: 500 }
    );
  }
}
