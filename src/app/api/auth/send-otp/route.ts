import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const rawPhone = String(body.phone || "").replace(/[\s-]/g, "");
    const normalized = rawPhone.startsWith("+880")
      ? "0" + rawPhone.slice(4)
      : rawPhone.startsWith("880")
      ? "0" + rawPhone.slice(3)
      : rawPhone;

    if (!/^01[3-9]\d{8}$/.test(normalized)) {
      return NextResponse.json(
        { ok: false, error: "Please enter a valid 11-digit Bangladesh mobile number (01XXXXXXXXX)." },
        { status: 400 }
      );
    }

    // Generate a 6-digit OTP code
    const otp = String(Math.floor(100000 + Math.random() * 900000));
    const verificationId = `OTP-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;

    return NextResponse.json({
      ok: true,
      verificationId,
      phone: normalized,
      maskedPhone: `${normalized.slice(0, 3)}****${normalized.slice(-4)}`,
      expiresIn: 60,
      // Returned for seamless interactive SMS preview in demo/sandbox environments
      demoOtp: otp,
      message: `Verification code sent to +88${normalized}`,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Unable to send OTP right now. Please try again." },
      { status: 500 }
    );
  }
}
