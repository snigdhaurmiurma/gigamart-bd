import { NextRequest, NextResponse } from "next/server";
import {
  dbFindCustomerByIdentifier,
  dbGetAddressesByOwner,
  dbGetOrdersForCustomer,
  normalizeBdPhone,
  toPublicCustomer,
} from "@/lib/db";
import {
  CUSTOMER_COOKIE_NAME,
  createCustomerSessionCookie,
  isRequestHttps,
  verifyPassword,
} from "@/lib/customerSession";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const identifier = String(body.identifier || "").trim();
    const password = String(body.password || "");

    if (!identifier || !password) {
      return NextResponse.json(
        { ok: false, error: "Please enter your phone/email and password." },
        { status: 400 }
      );
    }

    const found = await dbFindCustomerByIdentifier(identifier);
    if (!found) {
      return NextResponse.json(
        { ok: false, error: "No account found with that mobile number or email. Try Sign Up or OTP." },
        { status: 401 }
      );
    }

    if (!verifyPassword(password, found.passwordHash)) {
      return NextResponse.json(
        { ok: false, error: "Incorrect password. Please try again or reset via OTP." },
        { status: 401 }
      );
    }

    const user = toPublicCustomer(found);
    const ownerKey = normalizeBdPhone(found.phone) || found.email.toLowerCase();
    const [orders, addresses] = await Promise.all([
      dbGetOrdersForCustomer(found.phone, found.email),
      dbGetAddressesByOwner(ownerKey),
    ]);

    const cookieVal = createCustomerSessionCookie({
      id: found.id,
      phone: found.phone,
      email: found.email,
    });

    const res = NextResponse.json({ ok: true, user, orders, addresses });
    res.cookies.set(CUSTOMER_COOKIE_NAME, cookieVal, {
      httpOnly: true,
      sameSite: "lax",
      secure: isRequestHttps(req),
      path: "/",
      maxAge: 30 * 24 * 60 * 60,
    });
    return res;
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json(
      { ok: false, error: "Sign in failed. Please try again." },
      { status: 500 }
    );
  }
}
