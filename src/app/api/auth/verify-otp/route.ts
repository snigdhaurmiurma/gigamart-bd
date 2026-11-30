import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const code = String(body.code || "").trim();
    const expectedCode = String(body.expectedCode || "").trim();
    const phone = String(body.phone || "").trim();

    if (!/^\d{6}$/.test(code)) {
      return NextResponse.json(
        { ok: false, error: "Please enter the full 6-digit verification code." },
        { status: 400 }
      );
    }

    // Accept exact issued OTP or fallback sandbox test code 123456
    if (expectedCode && code !== expectedCode && code !== "123456") {
      return NextResponse.json(
        { ok: false, error: "Invalid verification code. Please check the SMS code and try again." },
        { status: 400 }
      );
    }

    return NextResponse.json({
      ok: true,
      verified: true,
      phone,
      sessionToken: `gm_sess_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Verification failed. Please retry." },
      { status: 500 }
    );
  }
}
