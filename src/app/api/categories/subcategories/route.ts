import { NextRequest, NextResponse } from "next/server";
import { dbAddSubcategory, dbRemoveSubcategory } from "@/lib/db";
import { requireAdmin } from "@/lib/customerSession";

export async function POST(req: NextRequest) {
  try {
    if (!requireAdmin(req)) {
      return NextResponse.json({ ok: false, error: "Admin login required." }, { status: 401 });
    }
    const body = await req.json();
    const categories = await dbAddSubcategory(
      String(body.categorySlug || ""),
      String(body.name || "")
    );
    return NextResponse.json({ ok: true, categories });
  } catch {
    return NextResponse.json({ ok: false, error: "Failed to add subcategory." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    if (!requireAdmin(req)) {
      return NextResponse.json({ ok: false, error: "Admin login required." }, { status: 401 });
    }
    const body = await req.json();
    const categories = await dbRemoveSubcategory(
      String(body.categorySlug || ""),
      String(body.name || "")
    );
    return NextResponse.json({ ok: true, categories });
  } catch {
    return NextResponse.json({ ok: false, error: "Failed to remove subcategory." }, { status: 500 });
  }
}
