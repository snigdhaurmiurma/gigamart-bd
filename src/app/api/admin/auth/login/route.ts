import { NextRequest, NextResponse } from "next/server";
import {
  createAdminSessionCookie,
  getAdminCredentials,
  getIntegrationStatus,
} from "@/lib/otpService";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    const admin = getAdminCredentials();

    if (!email || !password) {
      return NextResponse.json(
        { ok: false, error: "Please enter your administrator email and password." },
        { status: 400 }
      );
    }

    if (email !== admin.email || password !== admin.password) {
      return NextResponse.json(
        { ok: false, error: "Access denied. Invalid administrator email or password." },
        { status: 401 }
      );
    }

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
      { ok: false, error: "Unable to sign in right now. Please try again." },
      { status: 500 }
    );
  }
}
