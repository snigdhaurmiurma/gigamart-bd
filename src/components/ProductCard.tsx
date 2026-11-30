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
    addToCart(product, product.variants[0], 1);
    router.push("/checkout");
  };

  return (
    <article className="product-card">
      <div className="product-img-box">
        {product.discountPercent > 0 && (
          <span className="discount-badge">-{product.discountPercent}%</span>
        )}
        <span className="brand-pill">{product.brand}</span>

        {/* Daraz / Alibaba Style Quick Micro-Action Buttons */}
        <div className="card-quick-tools">
          <button
            type="button"
            className={`card-tool-btn ${wishlisted ? "wishlisted" : ""}`}
            aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
            title={wishlisted ? "Saved in Wishlist" : "Save to Wishlist"}
            onClick={() => toggleWishlist(product.id)}
          >
            <Heart size={13} fill={wishlisted ? "currentColor" : "none"} />
          </button>
          <button
            type="button"
            className="card-tool-btn"
            aria-label={`Quick view ${product.title}`}
            title="Quick View"
            onClick={() => setQuickViewProduct(product)}
          >
            <Eye size={13} />
          </button>
        </div>

        <Link href={`/product/${product.slug}`} style={{ display: "block", width: "100%", height: "100%" }}>
          <img src={product.image} alt={product.title} loading="lazy" />
        </Link>
      </div>

      <div className="product-body">
        <Link href={`/product/${product.slug}`} className="product-title">
          {product.title}
        </Link>
        <div className="product-bn-title bn">{product.bnTitle}</div>

        <div className="product-rating-row">
          <Star size={12} fill="#f59e0b" color="#f59e0b" />
          <strong style={{ color: "#111827", fontSize: "11.5px" }}>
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
            disabled={outOfStock}
            style={outOfStock ? { background: "#9ca3af", cursor: "not-allowed" } : undefined}
            onClick={handleOrderNow}
          >
            {outOfStock ? "স্টক আউট" : "অর্ডার করুন"}
          </button>
          <button
            type="button"
            className="btn-add-icon"
            disabled={outOfStock}
            aria-label={`Add ${product.title} to cart`}
            title="Add to Cart"
            onClick={() => addToCart(product, product.variants[0], 1)}
          >
            <ShoppingCart size={15} />
          </button>
        </div>
      </div>
    </article>
  );
}
