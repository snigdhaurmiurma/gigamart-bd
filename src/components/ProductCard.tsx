"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShoppingCart, Star, Heart, Eye } from "lucide-react";
import { Product, formatBDT } from "@/data/catalog";
import { useStore } from "@/context/StoreContext";

export default function ProductCard({ product }: { product: Product }) {
  const router = useRouter();
  const { addToCart, toggleWishlist, isWishlisted, setQuickViewProduct } = useStore();
  const wishlisted = isWishlisted(product.id);
  const outOfStock = product.stock <= 0;

  const handleOrderNow = () => {
    if (outOfStock) return;
    const added = addToCart(product, product.variants[0], 1, { goToCheckout: true });
    if (added) {
      router.push("/checkout");
    }
  };

  return (
    <article className="daraz-card">
      <div className="daraz-card-img-wrap">
        {product.discountPercent > 0 && (
          <span className="giga-card-disc-pill">-{product.discountPercent}%</span>
        )}
        <div className="card-quick-tools">
          <button
            type="button"
            className={`card-tool-btn ${wishlisted ? "wishlisted" : ""}`}
            aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
            title={wishlisted ? "Saved in Wishlist" : "Save to Wishlist"}
            onClick={() => toggleWishlist(product.id)}
          >
            <Heart size={12} fill={wishlisted ? "currentColor" : "none"} />
          </button>
          <button
            type="button"
            className="card-tool-btn"
            aria-label={`Quick view ${product.title}`}
            title="Quick View"
            onClick={() => setQuickViewProduct(product)}
          >
            <Eye size={12} />
          </button>
        </div>

        <Link
          href={`/product/${product.slug}`}
          className="daraz-card-img-link"
        >
          <img src={product.image} alt={product.title} loading="lazy" />
        </Link>
      </div>

      <div className="daraz-card-body">
        <Link href={`/product/${product.slug}`} className="daraz-card-title">
          {product.title}
        </Link>

        {/* Exact Daraz 2-Line Price Layout: Big #f85606 price + inline strikethrough & -XX% */}
        <div className="daraz-price-main">{formatBDT(product.price)}</div>
        <div className="daraz-price-sub">
          {product.oldPrice > product.price ? (
            <>
              <span className="daraz-price-old">{formatBDT(product.oldPrice)}</span>
              <span className="daraz-discount-inline">-{product.discountPercent}%</span>
            </>
          ) : (
            <span style={{ visibility: "hidden" }}>0</span>
          )}
        </div>

        {/* Daraz Star Rating Row */}
        <div className="daraz-rating-row">
          <span className="daraz-stars">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                size={10}
                fill={i < Math.round(product.rating) ? "#faca51" : "#e5e7eb"}
                color={i < Math.round(product.rating) ? "#faca51" : "#e5e7eb"}
              />
            ))}
          </span>
          <span className="daraz-review-cnt">({product.reviews})</span>
        </div>

        {/* Compact Workable Buy / Add Cart Action Strip */}
        <div className="daraz-card-actions">
          <button
            type="button"
            className="daraz-buy-btn bn"
            disabled={outOfStock}
            onClick={handleOrderNow}
          >
            {outOfStock ? "স্টক আউট" : "অর্ডার করুন"}
          </button>
          <button
            type="button"
            className="daraz-cart-btn"
            disabled={outOfStock}
            aria-label={`Add ${product.title} to cart`}
            title="Add to Cart"
            onClick={() => addToCart(product, product.variants[0], 1)}
          >
            <ShoppingCart size={14} />
          </button>
        </div>
      </div>
    </article>
  );
}
