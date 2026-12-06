import { NextRequest, NextResponse } from "next/server";
import {
  dbCreateCustomer,
  dbFindCustomerByIdentifier,
  normalizeBdPhone,
  toPublicCustomer,
} from "@/lib/db";
import {
  CUSTOMER_COOKIE_NAME,
  createCustomerSessionCookie,
  hashPassword,
  isRequestHttps,
} from "@/lib/customerSession";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    const phone = normalizeBdPhone(String(body.phone || "").trim());
    const emailInput = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    if (!name) {
      return NextResponse.json({ ok: false, error: "Please enter your full name." }, { status: 400 });
    }
    if (!/^01[3-9]\d{8}$/.test(phone)) {
      return NextResponse.json(
        { ok: false, error: "Please enter a valid Bangladesh mobile number (01XXXXXXXXX)." },
        { status: 400 }
      );
    }
    if (password.length < 6) {
      return NextResponse.json(
        { ok: false, error: "Password must be at least 6 characters long." },
        { status: 400 }
      );
    }

    const existingPhone = await dbFindCustomerByIdentifier(phone);
    if (existingPhone) {
      return NextResponse.json(
        { ok: false, error: "An account with this mobile number already exists. Please sign in." },
        { status: 409 }
      );
    }
    const finalEmail = emailInput || `${phone}@gigamartbd.com`;
    if (emailInput) {
      const existingEmail = await dbFindCustomerByIdentifier(emailInput);
      if (existingEmail) {
        return NextResponse.json(
          { ok: false, error: "An account with this email already exists. Please sign in." },
          { status: 409 }
        );
      }
    }

    const created = await dbCreateCustomer({
      name,
      phone,
      email: finalEmail,
      passwordHash: hashPassword(password),
      verified: body.verified ?? true,
      provider: "password",
      points: 200,
    });

    const user = toPublicCustomer(created);
    const cookieVal = createCustomerSessionCookie({
      id: created.id,
      phone: created.phone,
      email: created.email,
    });

    const res = NextResponse.json({ ok: true, user, orders: [], addresses: [] });
    res.cookies.set(CUSTOMER_COOKIE_NAME, cookieVal, {
      httpOnly: true,
      sameSite: "lax",
      secure: isRequestHttps(req),
      path: "/",
      maxAge: 30 * 24 * 60 * 60,
    });
    return res;
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json(
      { ok: false, error: "Unable to create account right now. Please try again." },
      { status: 500 }
    );
  }
}
