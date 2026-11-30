"use client";

import React from "react";
import Link from "next/link";
import { Heart, ShoppingCart } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import ProductCard from "@/components/ProductCard";

export default function WishlistPage() {
  const { products, wishlist, addToCart } = useStore();
  const savedProducts = products.filter((p) => wishlist.includes(p.id));

  return (
    <div className="container" style={{ padding: "20px 14px 52px" }}>
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span>/</span>
        <span style={{ color: "#111827", fontWeight: 600 }}>My Wishlist</span>
      </nav>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "10px", marginBottom: "18px" }}>
        <h1 className="bn" style={{ margin: 0, fontSize: "22px", fontWeight: 800, display: "flex", alignItems: "center", gap: "8px" }}>
          <Heart size={22} color="#e11d48" fill="#e11d48" />
          আমার উইশলিস্ট ({savedProducts.length})
        </h1>
        {savedProducts.length > 0 && (
          <button
            type="button"
            className="btn-green"
            onClick={() => {
              savedProducts.forEach((p) => {
                if (p.stock > 0) addToCart(p, p.variants[0], 1);
              });
            }}
          >
            <ShoppingCart size={15} /> Move All to Cart
          </button>
        )}
      </div>

      {savedProducts.length === 0 ? (
        <div className="panel-card" style={{ textAlign: "center", padding: "52px 20px" }}>
          <Heart size={46} color="#d1d5db" style={{ margin: "0 auto 12px" }} />
          <h2 className="bn" style={{ justifyContent: "center" }}>
            আপনার উইশলিস্ট এখনো খালি!
          </h2>
          <p style={{ color: "#6b7280", marginBottom: "20px" }}>
            Tap the heart icon on any product card to save favorites for later.
          </p>
          <Link href="/category/all" className="btn-primary">
            Explore Products →
          </Link>
        </div>
      ) : (
        <div className="product-grid">
          {savedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
