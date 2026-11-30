import { NextRequest, NextResponse } from "next/server";
import {
  createAdminSessionCookie,
  getAdminCredentials,
  getIntegrationStatus,
  verifySignedOtpToken,
} from "@/lib/otpService";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const code = String(body.code || "").trim();
    const otpToken = String(body.otpToken || "").trim();

    if (!/^\d{6}$/.test(code)) {
      return NextResponse.json(
        { ok: false, error: "Please enter the full 6-digit Admin 2FA code." },
        { status: 400 }
      );
    }

    const verified = verifySignedOtpToken({
      token: otpToken,
      scope: "admin",
      code,
    });

    if (!verified.ok) {
      return NextResponse.json(
        { ok: false, error: verified.error || "Invalid Admin 2FA code." },
        { status: 401 }
      );
    }

    const admin = getAdminCredentials();
    const sessionValue = createAdminSessionCookie({
      email: admin.email,
      name: admin.name,
      role: "SUPER_ADMIN",
    });

    const response = NextResponse.json({
      ok: true,
      admin: {
        email: admin.email,
        name: admin.name,
        phone: admin.phone,
        role: "SUPER_ADMIN",
      },
      integrations: getIntegrationStatus(),
    });

    const isHttps =
      req.nextUrl.protocol === "https:" ||
      req.headers.get("x-forwarded-proto") === "https";

    response.cookies.set("gm_admin_session", sessionValue, {
      httpOnly: true,
      sameSite: "lax",
      secure: isHttps,
      path: "/",
      maxAge: 60 * 60 * 12, // 12 hours
    });

    return response;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Admin 2FA verification failed." },
      { status: 500 }
    );
  }
}
