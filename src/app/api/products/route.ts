import { NextRequest, NextResponse } from "next/server";
import {
  dbAddProduct,
  dbGetCategories,
  dbGetProducts,
  dbResetCatalog,
} from "@/lib/db";
import { requireAdmin } from "@/lib/customerSession";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const products = await dbGetProducts();
    return NextResponse.json({ ok: true, products });
  } catch {
    return NextResponse.json({ ok: false, error: "Failed to load products." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    if (!requireAdmin(req)) {
      return NextResponse.json({ ok: false, error: "Admin login required." }, { status: 401 });
    }
    const body = await req.json();
    const product = await dbAddProduct(body);
    const categories = await dbGetCategories();
    return NextResponse.json({ ok: true, product, categories });
  } catch (err) {
    console.error("POST /api/products error:", err);
    return NextResponse.json({ ok: false, error: "Failed to add product." }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    if (!requireAdmin(req)) {
      return NextResponse.json({ ok: false, error: "Admin login required." }, { status: 401 });
    }
    const result = await dbResetCatalog();
    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    console.error("PUT /api/products reset error:", err);
    return NextResponse.json({ ok: false, error: "Failed to reset catalog." }, { status: 500 });
  }
}
