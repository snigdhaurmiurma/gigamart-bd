import { NextRequest, NextResponse } from "next/server";
import {
  dbDeleteProduct,
  dbGetCategories,
  dbUpdateProduct,
} from "@/lib/db";
import { requireAdmin } from "@/lib/customerSession";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    if (!requireAdmin(req)) {
      return NextResponse.json({ ok: false, error: "Admin login required." }, { status: 401 });
    }
    const { id } = await context.params;
    const body = await req.json();
    const product = await dbUpdateProduct(id, body);
    if (!product) {
      return NextResponse.json({ ok: false, error: "Product not found." }, { status: 404 });
    }
    const categories = await dbGetCategories();
    return NextResponse.json({ ok: true, product, categories });
  } catch (err) {
    console.error("PATCH /api/products/[id] error:", err);
    return NextResponse.json({ ok: false, error: "Failed to update product." }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    if (!requireAdmin(req)) {
      return NextResponse.json({ ok: false, error: "Admin login required." }, { status: 401 });
    }
    const { id } = await context.params;
    await dbDeleteProduct(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/products/[id] error:", err);
    return NextResponse.json({ ok: false, error: "Failed to delete product." }, { status: 500 });
  }
}
