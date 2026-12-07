import { NextRequest, NextResponse } from "next/server";
import {
  dbAddProduct,
  dbGetCategories,
  dbGetProductBySlug,
  dbGetProducts,
  dbResetCatalog,
  sanitizeDbError,
} from "@/lib/db";
import { requireAdmin } from "@/lib/customerSession";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const slug = req.nextUrl.searchParams.get("slug");
    if (slug) {
      const product = await dbGetProductBySlug(slug);
      if (!product) {
        return NextResponse.json(
          { ok: false, error: "Product not found." },
          { status: 404, headers: { "Cache-Control": "no-store, max-age=0" } }
        );
      }
      return NextResponse.json(
        { ok: true, product },
        { headers: { "Cache-Control": "no-store, max-age=0" } }
      );
    }
    const products = await dbGetProducts();
    return NextResponse.json(
      { ok: true, products },
      { headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  } catch (err) {
    console.error("GET /api/products error:", err);
    const diag = sanitizeDbError(err);
    return NextResponse.json(
      { ok: false, error: "Failed to load products.", code: diag.code, detail: diag.detail },
      { status: 500 }
    );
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
