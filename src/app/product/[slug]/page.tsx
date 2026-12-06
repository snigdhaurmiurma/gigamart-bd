import type { Metadata } from "next";
import { dbGetProductBySlug } from "@/lib/db";
import { formatBDT } from "@/data/catalog";
import ProductDetailClient from "@/components/ProductDetailClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await dbGetProductBySlug(slug).catch(() => null);
  if (!product) {
    return {
      title: "Product Details | GigaMart BD",
    };
  }
  return {
    title: `${product.title} (${formatBDT(product.price)}) | GigaMart BD`,
    description: product.description,
    openGraph: {
      title: `${product.title} — ${formatBDT(product.price)} | GigaMart BD`,
      description: product.description,
      type: "website",
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const initialProduct = await dbGetProductBySlug(slug).catch(() => null);

  return <ProductDetailClient slug={slug} initialProduct={initialProduct} />;
}
