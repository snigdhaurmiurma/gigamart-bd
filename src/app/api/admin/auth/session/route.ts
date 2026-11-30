import { NextRequest, NextResponse } from "next/server";
import {
  getAdminCredentials,
  getIntegrationStatus,
  verifyAdminSessionCookie,
} from "@/lib/otpService";

export async function GET(req: NextRequest) {
  const cookieVal = req.cookies.get("gm_admin_session")?.value;
  const session = verifyAdminSessionCookie(cookieVal);
  const integrations = getIntegrationStatus();

  if (!session) {
    return NextResponse.json({
      authenticated: false,
      integrations,
    });
  }

  const admin = getAdminCredentials();
  return NextResponse.json({
    authenticated: true,
    admin: {
      email: session.email,
      name: session.name,
      phone: admin.phone,
      role: session.role,
    },
    integrations,
  });
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true, authenticated: false });
  response.cookies.set("gm_admin_session", "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return response;
}
