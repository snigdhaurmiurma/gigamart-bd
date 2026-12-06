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
  verifyOtpProof,
} from "@/lib/customerSession";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const proof = verifyOtpProof(String(body.sessionToken || ""));
    if (!proof) {
      return NextResponse.json(
        { ok: false, error: "OTP verification expired. Please request a fresh code." },
        { status: 401 }
      );
    }

    const { channel, destination } = proof;
    const normPhone = channel === "phone" ? normalizeBdPhone(destination) : "";
    const normEmail = channel === "email" ? destination.trim().toLowerCase() : "";

    let customer = await dbFindCustomerByIdentifier(channel === "phone" ? normPhone : normEmail);
    let isNew = false;

    if (!customer) {
      isNew = true;
      const fallbackName =
        channel === "email"
          ? normEmail
              .split("@")[0]
              .replace(/[._-]+/g, " ")
              .replace(/\b\w/g, (c) => c.toUpperCase())
          : `GigaMart Shopper (${normPhone.slice(-4)})`;

      const fallbackPhone =
        normPhone || `019${Math.floor(10000000 + Math.random() * 89999999)}`;

      customer = await dbCreateCustomer({
        name: fallbackName,
        phone: fallbackPhone,
        email: normEmail || `${fallbackPhone}@gigamartbd.com`,
        passwordHash: hashPassword(crypto.randomBytes(12).toString("hex")),
        verified: true,
        provider: "phone",
        points: 200,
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

    const res = NextResponse.json({ ok: true, isNew, user, orders, addresses });
    res.cookies.set(CUSTOMER_COOKIE_NAME, cookieVal, {
      httpOnly: true,
      sameSite: "lax",
      secure: isRequestHttps(req),
      path: "/",
      maxAge: 30 * 24 * 60 * 60,
    });
    return res;
  } catch (err) {
    console.error("OTP login error:", err);
    return NextResponse.json(
      { ok: false, error: "Unable to complete OTP sign-in." },
      { status: 500 }
    );
  }
}
