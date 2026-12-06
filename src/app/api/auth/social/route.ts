import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  dbCreateCustomer,
  dbFindCustomerByIdentifier,
  dbGetAddressesByOwner,
  dbGetOrdersForCustomer,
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
    const provider = body.provider === "facebook" ? "facebook" : "google";
    const name = String(body.name || "").trim();
    const phone = normalizeBdPhone(String(body.phone || "").trim());
    const email = String(body.email || "").trim().toLowerCase();

    if (!name || !email) {
      return NextResponse.json({ ok: false, error: "Invalid social profile." }, { status: 400 });
    }

    let customer =
      (await dbFindCustomerByIdentifier(email)) ||
      (phone ? await dbFindCustomerByIdentifier(phone) : null);

    if (!customer) {
      customer = await dbCreateCustomer({
        name,
        phone: phone || `017${Math.floor(10000000 + Math.random() * 89999999)}`,
        email,
        passwordHash: hashPassword(crypto.randomBytes(12).toString("hex")),
        verified: true,
        provider,
        points: 250,
      });
    }

    const user = toPublicCustomer(customer);
    const ownerKey = normalizeBdPhone(customer.phone) || customer.email.toLowerCase();
    const [orders, addresses] = await Promise.all([
      dbGetOrdersForCustomer(customer.phone, customer.email),
      dbGetAddressesByOwner(ownerKey),
    ]);

    const cookieVal = createCustomerSessionCookie({
      id: customer.id,
      phone: customer.phone,
      email: customer.email,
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
    console.error("Social login error:", err);
    return NextResponse.json({ ok: false, error: "Social login failed." }, { status: 500 });
  }
}
