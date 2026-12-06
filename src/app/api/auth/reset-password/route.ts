import { NextRequest, NextResponse } from "next/server";
import {
  dbGetAddressesByOwner,
  dbGetOrdersForCustomer,
  dbUpdateCustomerPassword,
  normalizeBdPhone,
  toPublicCustomer,
} from "@/lib/db";
import {
  CUSTOMER_COOKIE_NAME,
  createCustomerSessionCookie,
  hashPassword,
  isRequestHttps,
  verifyOtpProof,
} from "@/lib/customerSession";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const proof = verifyOtpProof(String(body.sessionToken || ""));
    if (!proof) {
      return NextResponse.json(
        { ok: false, error: "OTP verification expired. Please verify your code again." },
        { status: 401 }
      );
    }

    const newPassword = String(body.newPassword || "");
    const autoLogin = Boolean(body.autoLogin);

    if (newPassword.length < 6) {
      return NextResponse.json(
        { ok: false, error: "New password must be at least 6 characters." },
        { status: 400 }
      );
    }

    const updated = await dbUpdateCustomerPassword(
      proof.destination,
      hashPassword(newPassword)
    );
    if (!updated) {
      return NextResponse.json(
        { ok: false, error: "No registered account found for this phone or email." },
        { status: 404 }
      );
    }

    if (!autoLogin) {
      return NextResponse.json({ ok: true, autoLoggedIn: false });
    }

    const user = toPublicCustomer(updated);
    const ownerKey = normalizeBdPhone(updated.phone) || updated.email.toLowerCase();
    const [orders, addresses] = await Promise.all([
      dbGetOrdersForCustomer(updated.phone, updated.email),
      dbGetAddressesByOwner(ownerKey),
    ]);

    const cookieVal = createCustomerSessionCookie({
      id: updated.id,
      phone: updated.phone,
      email: updated.email,
    });

    const res = NextResponse.json({
      ok: true,
      autoLoggedIn: true,
      user,
      orders,
      addresses,
    });
    res.cookies.set(CUSTOMER_COOKIE_NAME, cookieVal, {
      httpOnly: true,
      sameSite: "lax",
      secure: isRequestHttps(req),
      path: "/",
      maxAge: 30 * 24 * 60 * 60,
    });
    return res;
  } catch (err) {
    console.error("Reset password error:", err);
    return NextResponse.json(
      { ok: false, error: "Unable to reset password right now." },
      { status: 500 }
    );
  }
}
