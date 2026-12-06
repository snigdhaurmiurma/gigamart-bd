import { NextRequest, NextResponse } from "next/server";
import {
  dbAddAddress,
  dbDeleteAddress,
  dbGetAddressesByOwner,
  normalizeBdPhone,
} from "@/lib/db";
import { getCustomerSession } from "@/lib/customerSession";

export async function POST(req: NextRequest) {
  try {
    const session = getCustomerSession(req);
    if (!session) {
      return NextResponse.json({ ok: false, error: "Please sign in first." }, { status: 401 });
    }
    const ownerKey = normalizeBdPhone(session.phone) || session.email.toLowerCase();
    const body = await req.json();
    await dbAddAddress(ownerKey, {
      label: String(body.label || "Home"),
      fullName: String(body.fullName || ""),
      phone: String(body.phone || session.phone),
      address: String(body.address || ""),
      zone: body.zone || "inside-dhaka",
    });
    const addresses = await dbGetAddressesByOwner(ownerKey);
    return NextResponse.json({ ok: true, addresses });
  } catch {
    return NextResponse.json({ ok: false, error: "Failed to save address." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = getCustomerSession(req);
    if (!session) {
      return NextResponse.json({ ok: false, error: "Please sign in first." }, { status: 401 });
    }
    const ownerKey = normalizeBdPhone(session.phone) || session.email.toLowerCase();
    const body = await req.json();
    await dbDeleteAddress(ownerKey, String(body.id || ""));
    const addresses = await dbGetAddressesByOwner(ownerKey);
    return NextResponse.json({ ok: true, addresses });
  } catch {
    return NextResponse.json({ ok: false, error: "Failed to delete address." }, { status: 500 });
  }
}
