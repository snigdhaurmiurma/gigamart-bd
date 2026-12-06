"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { X, Star, ShoppingCart, Heart, ExternalLink, CheckCircle2 } from "lucide-react";
import { formatBDT } from "@/data/catalog";
import { useStore } from "@/context/StoreContext";

export default function QuickViewModal() {
  const router = useRouter();
  const {
    quickViewProduct,
    setQuickViewProduct,
    addToCart,
    toggleWishlist,
    isWishlisted,
  } = useStore();

  const [chosenVariant, setChosenVariant] = useState("");
  const [chosenColor, setChosenColor] = useState("");
  const [quantity, setQuantity] = useState(1);

  if (!quickViewProduct) return null;

  const product = quickViewProduct;
  const activeVariant =
    chosenVariant && product.variants.includes(chosenVariant)
      ? chosenVariant
      : product.variants[0] || "Standard";
  const productColors = product.colors || [];
  const activeColor =
    chosenColor && productColors.some((c) => c.name === chosenColor)
      ? chosenColor
      : productColors[0]?.name || "";
  const finalVariant = activeColor ? `${activeColor} · ${activeVariant}` : activeVariant;
  const wishlisted = isWishlisted(product.id);

  const handleClose = () => {
    setChosenVariant("");
    setChosenColor("");
    setQuantity(1);
    setQuickViewProduct(null);
  };

  const handleBuyNow = () => {
    const added = addToCart(product, finalVariant, quantity, { goToCheckout: true });
    handleClose();
    if (added) {
      router.push("/checkout");
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`Quick view ${product.title}`}
      onClick={handleClose}
    >
      <div className="quickview-modal-box" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="modal-close-btn"
          aria-label="Close quick view"
          onClick={handleClose}
        >
          <X size={18} />
        </button>

        <div className="quickview-grid">
          <div className="quickview-img-col">
            {product.discountPercent > 0 && (
              <span className="discount-badge">-{product.discountPercent}%</span>
            )}
            <img src={product.image} alt={product.title} />
          </div>

          <div className="quickview-info-col">
            <span className="pdp-brand">
              {product.brand} · {product.subcategory}
            </span>
            <h2 style={{ margin: "0 0 4px", fontSize: "19px", fontWeight: 800, lineHeight: 1.3 }}>
              {product.title}
            </h2>
            <p className="bn" style={{ margin: "0 0 10px", fontSize: "13px", color: "#6b7280" }}>
              {product.bnTitle}
            </p>

            <div style={{ display: "flex", alignItems: "center", gap: "12px", fontSize: "12.5px", marginBottom: "10px" }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: "4px", fontWeight: 700 }}>
                <Star size={14} fill="#f59e0b" color="#f59e0b" />
                {product.rating.toFixed(1)} ({product.reviews})
              </span>
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "4px",
                  color: product.stock > 0 ? "#0e7a40" : "#dc2626",
                  fontWeight: 600,
                }}
              >
                <CheckCircle2 size={14} />
                {product.stock > 0 ? `In Stock (${product.stock})` : "Out of Stock"}
              </span>
            </div>

            <div style={{ display: "flex", alignItems: "baseline", gap: "10px", marginBottom: "12px" }}>
              <span style={{ fontSize: "23px", fontWeight: 800, color: "#f44e20" }}>
                {formatBDT(product.price)}
              </span>
              {product.oldPrice > product.price && (
                <span style={{ fontSize: "14px", color: "#9ca3af", textDecoration: "line-through" }}>
                  {formatBDT(product.oldPrice)}
                </span>
              )}
            </div>

            <p style={{ fontSize: "12.8px", color: "#4b5563", margin: "0 0 12px" }}>
              {product.description}
            </p>

            {productColors.length > 0 && (
              <div style={{ marginBottom: "12px" }}>
                <div style={{ fontSize: "12px", fontWeight: 700, color: "#374151", marginBottom: "6px" }}>
                  Color: <span style={{ color: "#f85606" }}>{activeColor}</span>
                </div>
                <div className="color-swatch-row">
                  {productColors.map((c) => (
                    <button
                      key={c.name}
                      type="button"
                      className={`color-swatch-btn ${activeColor === c.name ? "active" : ""}`}
                      onClick={() => setChosenColor(c.name)}
                    >
                      <span className="color-swatch-dot" style={{ background: c.hex }} />
                      <span>{c.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {product.variants.length > 0 && (
              <div style={{ marginBottom: "14px" }}>
                <div style={{ fontSize: "12px", fontWeight: 700, color: "#374151" }}>
                  Variant: <span style={{ color: "#f44e20" }}>{activeVariant}</span>
                </div>
                <div className="variant-pills">
                  {product.variants.map((v) => (
                    <button
                      key={v}
                      type="button"
                      className={`variant-pill ${activeVariant === v ? "active" : ""}`}
                      onClick={() => setChosenVariant(v)}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap", marginBottom: "14px" }}>
              <div className="qty-stepper">
                <button type="button" onClick={() => setQuantity((q) => Math.max(1, q - 1))}>
                  -
                </button>
                <span>{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(Math.max(1, product.stock), q + 1))}
                >
                  +
                </button>
              </div>

              <button
                type="button"
                className="btn-primary bn"
                disabled={product.stock <= 0}
                style={{ flex: 1 }}
                onClick={handleBuyNow}
              >
                অর্ডার করুন
              </button>

              <button
                type="button"
                className="btn-green"
                disabled={product.stock <= 0}
                onClick={() => {
                  addToCart(product, finalVariant, quantity);
                  handleClose();
                }}
              >
                <ShoppingCart size={15} /> Add
              </button>

              <button
                type="button"
                className="btn-outline"
                aria-label="Toggle wishlist"
                onClick={() => toggleWishlist(product.id)}
                style={{ color: wishlisted ? "#e11d48" : undefined, borderColor: wishlisted ? "#fda4af" : undefined }}
              >
                <Heart size={16} fill={wishlisted ? "#e11d48" : "none"} />
              </button>
            </div>

            <Link
              href={`/product/${product.slug}`}
              onClick={handleClose}
              style={{ display: "inline-flex", alignItems: "center", gap: "5px", fontSize: "12.5px", fontWeight: 700, color: "#0e7a40" }}
            >
              View Full Product Details & Reviews <ExternalLink size={13} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
