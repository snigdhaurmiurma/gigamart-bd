import { NextRequest, NextResponse } from "next/server";
import {
  dbAddMessage,
  dbDeleteMessage,
  dbToggleMessageStatus,
} from "@/lib/db";
import { requireAdmin } from "@/lib/customerSession";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const message = await dbAddMessage({
      name: String(body.name || ""),
      phone: String(body.phone || ""),
      message: String(body.message || ""),
    });
    return NextResponse.json({ ok: true, message });
  } catch {
    return NextResponse.json({ ok: false, error: "Failed to send message." }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    if (!requireAdmin(req)) {
      return NextResponse.json({ ok: false, error: "Admin login required." }, { status: 401 });
    }
    const body = await req.json();
    const message = await dbToggleMessageStatus(String(body.id || ""));
    if (!message) {
      return NextResponse.json({ ok: false, error: "Message not found." }, { status: 404 });
    }
    return NextResponse.json({ ok: true, message });
  } catch {
    return NextResponse.json({ ok: false, error: "Failed to update message." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    if (!requireAdmin(req)) {
      return NextResponse.json({ ok: false, error: "Admin login required." }, { status: 401 });
    }
    const body = await req.json();
    await dbDeleteMessage(String(body.id || ""));
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, error: "Failed to delete message." }, { status: 500 });
  }
}
