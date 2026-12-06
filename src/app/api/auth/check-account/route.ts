import { NextRequest, NextResponse } from "next/server";
import { dbFindCustomerByIdentifier } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const destination = String(body.destination || "").trim();
    if (!destination) {
      return NextResponse.json({ ok: true, exists: false });
    }
    const found = await dbFindCustomerByIdentifier(destination);
    return NextResponse.json({ ok: true, exists: Boolean(found) });
  } catch {
    return NextResponse.json({ ok: false, exists: false }, { status: 500 });
  }
}
