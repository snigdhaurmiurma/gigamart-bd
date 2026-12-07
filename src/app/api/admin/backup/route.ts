import { NextRequest, NextResponse } from "next/server";
import {
  dbGetCategories,
  dbGetProducts,
  dbImportCatalogBatch,
  sanitizeDbError,
} from "@/lib/db";
import { requireAdmin } from "@/lib/customerSession";
import { Category, Product } from "@/data/catalog";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    if (!requireAdmin(req)) {
      return NextResponse.json({ ok: false, error: "Admin login required." }, { status: 401 });
    }
    const [categories, products] = await Promise.all([dbGetCategories(), dbGetProducts()]);
    return NextResponse.json(
      {
        ok: true,
        version: 1,
        exportedAt: new Date().toISOString(),
        categories,
        products,
      },
      { headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  } catch (err) {
    console.error("GET /api/admin/backup error:", err);
    const diag = sanitizeDbError(err);
    return NextResponse.json(
      { ok: false, error: "Failed to export backup.", code: diag.code, detail: diag.detail },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    if (!requireAdmin(req)) {
      return NextResponse.json({ ok: false, error: "Admin login required." }, { status: 401 });
    }
    const body = (await req.json()) as {
      categories?: Category[];
      products?: Product[];
      clearFirst?: boolean;
    };

    const categories = Array.isArray(body.categories) ? body.categories : [];
    const products = Array.isArray(body.products) ? body.products : [];

    if (categories.length === 0 && products.length === 0 && !body.clearFirst) {
      return NextResponse.json(
        { ok: false, error: "Backup batch is empty." },
        { status: 400 }
      );
    }

    const result = await dbImportCatalogBatch({
      categories,
      products,
      clearFirst: Boolean(body.clearFirst),
    });

    return NextResponse.json({
      ok: true,
      ...result,
    });
  } catch (err) {
    console.error("POST /api/admin/backup error:", err);
    const diag = sanitizeDbError(err);
    return NextResponse.json(
      { ok: false, error: "Failed to import backup batch.", code: diag.code, detail: diag.detail },
      { status: 500 }
    );
  }
}
