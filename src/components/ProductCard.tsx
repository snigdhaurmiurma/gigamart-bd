"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShoppingCart, Star } from "lucide-react";
import { Product, formatBDT } from "@/data/catalog";
import { useStore } from "@/context/StoreContext";

export default function ProductCard({ product }: { product: Product }) {
  const router = useRouter();
  const { addToCart } = useStore();

  const handleOrderNow = () => {
    addToCart(product, product.variants[0], 1);
    router.push("/checkout");
  };

  return (
    <article className="product-card">
      <Link href={`/product/${product.slug}`} className="product-img-box">
        {product.discountPercent > 0 && (
          <span className="discount-badge">-{product.discountPercent}%</span>
        )}
        <span className="brand-pill">{product.brand}</span>
        <img src={product.image} alt={product.title} loading="lazy" />
      </Link>

      <div className="product-body">
        <Link href={`/product/${product.slug}`} className="product-title">
          {product.title}
        </Link>
        <div className="product-bn-title bn">{product.bnTitle}</div>

        <div className="product-rating-row">
          <Star size={13} fill="#f59e0b" color="#f59e0b" />
          <strong style={{ color: "#111827", fontSize: "12px" }}>
            {product.rating.toFixed(1)}
          </strong>
          <span>({product.reviews})</span>
        </div>

        <div className="product-price-row">
          <span className="price-now">{formatBDT(product.price)}</span>
          {product.oldPrice > product.price && (
            <span className="price-old">{formatBDT(product.oldPrice)}</span>
          )}
        </div>

        <div className="product-card-actions">
          <button
            type="button"
            className="btn-order-now bn"
            onClick={handleOrderNow}
          >
            অর্ডার করুন
          </button>
          <button
            type="button"
            className="btn-add-icon"
            aria-label={`Add ${product.title} to cart`}
            title="Add to Cart"
            onClick={() => addToCart(product, product.variants[0], 1)}
          >
            <ShoppingCart size={17} />
          </button>
        </div>
      </div>
    </article>
  );
}
