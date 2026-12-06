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
    return NextResponse.json(
      {
        authenticated: false,
        integrations,
      },
      { headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  }

  const admin = getAdminCredentials();
  return NextResponse.json(
    {
      authenticated: true,
      admin: {
        email: session.email,
        name: session.name,
        phone: admin.phone,
        role: session.role,
      },
      integrations,
    },
    { headers: { "Cache-Control": "no-store, max-age=0" } }
  );
}

export async function DELETE(req: NextRequest) {
  const isHttps =
    req.nextUrl.protocol === "https:" ||
    req.headers.get("x-forwarded-proto") === "https";
  const response = NextResponse.json({ ok: true, authenticated: false });
  response.cookies.set("gm_admin_session", "", {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttps,
    path: "/",
    maxAge: 0,
  });
  return response;
}
