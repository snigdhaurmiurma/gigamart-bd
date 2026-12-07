import { NextRequest, NextResponse } from "next/server";
import {
  dbAddCategory,
  dbDeleteCategory,
  dbGetCategories,
  dbUpdateCategory,
} from "@/lib/db";
import { requireAdmin } from "@/lib/customerSession";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const categories = await dbGetCategories();
    return NextResponse.json(
      { ok: true, categories },
      { headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  } catch {
    return NextResponse.json(
      { ok: false, error: "Failed to load categories." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    if (!requireAdmin(req)) {
      return NextResponse.json(
        { ok: false, error: "Admin login required." },
        { status: 401 }
      );
    }
    const body = await req.json();
    const name = String(body.name || "").trim();
    if (!name) {
      return NextResponse.json(
        { ok: false, error: "Category name is required." },
        { status: 400 }
      );
    }

    const result = await dbAddCategory({
      name,
      bnName: body.bnName ? String(body.bnName) : undefined,
      accentColor: body.accentColor ? String(body.accentColor) : undefined,
      image: body.image ? String(body.image) : undefined,
      subcategories: Array.isArray(body.subcategories)
        ? body.subcategories.map((s: unknown) => String(s || "").trim()).filter(Boolean)
        : undefined,
    });

    return NextResponse.json({
      ok: true,
      category: result.category,
      categories: result.categories,
    });
  } catch (err) {
    console.error("POST /api/categories error:", err);
    return NextResponse.json(
      { ok: false, error: "Unable to create category." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    if (!requireAdmin(req)) {
      return NextResponse.json(
        { ok: false, error: "Admin login required." },
        { status: 401 }
      );
    }
    const body = await req.json();
    const slug = String(body.slug || "").trim();
    if (!slug) {
      return NextResponse.json(
        { ok: false, error: "Category slug is required." },
        { status: 400 }
      );
    }
    const categories = await dbUpdateCategory(slug, {
      name: typeof body.name === "string" ? body.name : undefined,
      bnName: typeof body.bnName === "string" ? body.bnName : undefined,
      accentColor: typeof body.accentColor === "string" ? body.accentColor : undefined,
      image: typeof body.image === "string" ? body.image : undefined,
    });
    return NextResponse.json({ ok: true, categories });
  } catch (err) {
    console.error("PATCH /api/categories error:", err);
    return NextResponse.json(
      { ok: false, error: "Unable to update category." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    if (!requireAdmin(req)) {
      return NextResponse.json(
        { ok: false, error: "Admin login required." },
        { status: 401 }
      );
    }
    const body = await req.json();
    const slug = String(body.slug || "").trim();
    if (!slug) {
      return NextResponse.json(
        { ok: false, error: "Category slug is required." },
        { status: 400 }
      );
    }
    const categories = await dbDeleteCategory(slug);
    return NextResponse.json({ ok: true, categories });
  } catch (err) {
    console.error("DELETE /api/categories error:", err);
    return NextResponse.json(
      { ok: false, error: "Unable to delete category." },
      { status: 500 }
    );
  }
}
