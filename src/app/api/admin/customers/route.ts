import { NextRequest, NextResponse } from "next/server";
import {
  dbDeleteCustomer,
  dbGetAllCustomers,
  dbUpdateCustomerPassword,
} from "@/lib/db";
import { hashPassword, requireAdmin } from "@/lib/customerSession";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    if (!requireAdmin(req)) {
      return NextResponse.json({ ok: false, error: "Admin login required." }, { status: 401 });
    }
    const customers = await dbGetAllCustomers();
    return NextResponse.json({ ok: true, customers });
  } catch {
    return NextResponse.json({ ok: false, error: "Failed to load customers." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    if (!requireAdmin(req)) {
      return NextResponse.json({ ok: false, error: "Admin login required." }, { status: 401 });
    }
    const body = await req.json();
    const identifier = String(body.identifier || "").trim();
    const newPassword = String(body.newPassword || "");

    if (newPassword.length < 6) {
      return NextResponse.json(
        { ok: false, error: "Temporary password must be at least 6 characters." },
        { status: 400 }
      );
    }

    const updated = await dbUpdateCustomerPassword(identifier, hashPassword(newPassword));
    if (!updated) {
      return NextResponse.json({ ok: false, error: "Customer account not found." }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, error: "Unable to update customer password." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    if (!requireAdmin(req)) {
      return NextResponse.json({ ok: false, error: "Admin login required." }, { status: 401 });
    }
    const body = await req.json();
    await dbDeleteCustomer(String(body.phone || body.id || ""));
    const customers = await dbGetAllCustomers();
    return NextResponse.json({ ok: true, customers });
  } catch {
    return NextResponse.json({ ok: false, error: "Failed to remove customer." }, { status: 500 });
  }
}
