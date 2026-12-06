import { NextRequest, NextResponse } from "next/server";
import {
  dbFindCustomerById,
  dbUpdateCustomerProfile,
  toPublicCustomer,
} from "@/lib/db";
import {
  CUSTOMER_COOKIE_NAME,
  getCustomerSession,
  isRequestHttps,
} from "@/lib/customerSession";

export async function GET(req: NextRequest) {
  const session = getCustomerSession(req);
  if (!session) {
    return NextResponse.json({ authenticated: false, user: null });
  }
  const found = await dbFindCustomerById(session.id);
  if (!found) {
    return NextResponse.json({ authenticated: false, user: null });
  }
  return NextResponse.json({ authenticated: true, user: toPublicCustomer(found) });
}

export async function PATCH(req: NextRequest) {
  const session = getCustomerSession(req);
  if (!session) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json();
  const updated = await dbUpdateCustomerProfile(session.id, {
    name: typeof body.name === "string" ? body.name : undefined,
    email: typeof body.email === "string" ? body.email : undefined,
    gender: typeof body.gender === "string" ? body.gender : undefined,
  });
  if (!updated) {
    return NextResponse.json({ ok: false, error: "Account not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true, user: toPublicCustomer(updated) });
}

export async function DELETE(req: NextRequest) {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(CUSTOMER_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: isRequestHttps(req),
    path: "/",
    maxAge: 0,
  });
  return res;
}
