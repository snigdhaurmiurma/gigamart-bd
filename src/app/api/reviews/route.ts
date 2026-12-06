import { NextRequest, NextResponse } from "next/server";
import { dbAddReview, dbGetProducts } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const review = await dbAddReview({
      productId: String(body.productId || ""),
      author: String(body.author || "Verified Shopper"),
      rating: Number(body.rating || 5),
      comment: String(body.comment || ""),
      verifiedPurchase: true,
    });
    const products = await dbGetProducts();
    return NextResponse.json({ ok: true, review, products });
  } catch {
    return NextResponse.json({ ok: false, error: "Failed to submit review." }, { status: 500 });
  }
}
