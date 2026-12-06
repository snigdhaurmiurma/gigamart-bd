"use client";

import React from "react";
import Link from "next/link";
import { ShoppingBag, Trash2, Heart, ArrowRight, ShieldCheck, Tag } from "lucide-react";
import { COUPONS, formatBDT } from "@/data/catalog";
import { useStore } from "@/context/StoreContext";

export default function CartPage() {
  const {
    cart,
    cartCount,
    cartTotal,
    updateQuantity,
    removeFromCart,
    clearCart,
    toggleWishlist,
    isWishlisted,
    user,
    openAuthModal,
  } = useStore();

  const totalMrp = cart.reduce((s, item) => s + item.oldPrice * item.quantity, 0);
  const totalSavings = Math.max(0, totalMrp - cartTotal);

  return (
    <div className="container" style={{ padding: "20px 14px 52px" }}>
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span>/</span>
        <span style={{ color: "#111827", fontWeight: 600 }}>Shopping Cart</span>
      </nav>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "10px", marginBottom: "16px" }}>
        <h1 className="bn" style={{ margin: 0, fontSize: "22px", fontWeight: 800 }}>
          শপিং কার্ট ({cartCount} টি পণ্য)
        </h1>
        {cart.length > 0 && (
          <button type="button" className="btn-outline" onClick={clearCart}>
            <Trash2 size={14} /> Clear Cart
          </button>
        )}
      </div>

      {cart.length === 0 ? (
        <div className="panel-card" style={{ textAlign: "center", padding: "52px 20px" }}>
          <ShoppingBag size={48} color="#9ca3af" style={{ margin: "0 auto 12px" }} />
          <h2 className="bn" style={{ justifyContent: "center" }}>
            আপনার শপিং কার্ট বর্তমানে খালি!
          </h2>
          <p style={{ color: "#6b7280", marginBottom: "20px" }}>
            Browse our 50+ authentic Bangladeshi products across 10 categories.
          </p>
          <Link href="/category/all" className="btn-primary bn">
            শপিং শুরু করুন →
          </Link>
        </div>
      ) : (
        <div className="checkout-grid">
          <div className="panel-card" style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {cart.map((item) => {
              const saved = isWishlisted(item.productId);
              return (
                <div
                  key={`${item.productId}-${item.variant}`}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "74px 1fr auto",
                    gap: "14px",
                    alignItems: "center",
                    paddingBottom: "12px",
                    borderBottom: "1px solid #f3f4f6",
                  }}
                >
                  <Link href={`/product/${item.slug}`}>
                    <img
                      src={item.image}
                      alt={item.title}
                      style={{
                        width: "74px",
                        height: "74px",
                        objectFit: "cover",
                        border: "1px solid #e5e7eb",
                        borderRadius: "6px",
                      }}
                    />
                  </Link>

                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: "11px", fontWeight: 700, color: "#0e7a40" }}>
                      {item.brand}
                    </div>
                    <Link href={`/product/${item.slug}`} style={{ fontWeight: 700, fontSize: "14px" }}>
                      {item.title}
                    </Link>
                    <div className="bn" style={{ fontSize: "12px", color: "#6b7280" }}>
                      {item.variant} · {item.bnTitle}
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: "12px", marginTop: "8px", flexWrap: "wrap" }}>
                      <div className="qty-mini">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.productId, item.variant, item.quantity - 1)}
                        >
                          -
                        </button>
                        <span>{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.productId, item.variant, item.quantity + 1)}
                        >
                          +
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleWishlist(item.productId)}
                        style={{
                          border: "none",
                          background: "transparent",
                          color: saved ? "#e11d48" : "#6b7280",
                          fontSize: "12px",
                          fontWeight: 600,
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "4px",
                          cursor: "pointer",
                        }}
                      >
                        <Heart size={13} fill={saved ? "#e11d48" : "none"} />
                        {saved ? "Saved" : "Save"}
                      </button>

                      <button
                        type="button"
                        onClick={() => removeFromCart(item.productId, item.variant)}
                        style={{
                          border: "none",
                          background: "transparent",
                          color: "#dc2626",
                          fontSize: "12px",
                          fontWeight: 600,
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "4px",
                          cursor: "pointer",
                        }}
                      >
                        <Trash2 size={13} /> Remove
                      </button>
                    </div>
                  </div>

                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: "16px", fontWeight: 800, color: "#f44e20" }}>
                      {formatBDT(item.price * item.quantity)}
                    </div>
                    {item.oldPrice > item.price && (
                      <div style={{ fontSize: "11.5px", color: "#9ca3af", textDecoration: "line-through" }}>
                        {formatBDT(item.oldPrice * item.quantity)}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="panel-card" style={{ position: "sticky", top: "112px" }}>
            <h2 className="bn">কার্ট সামারি (Order Summary)</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px", fontSize: "13.5px", marginBottom: "14px" }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>Items ({cartCount})</span>
                <strong>{formatBDT(cartTotal)}</strong>
              </div>
              {totalSavings > 0 && (
                <div style={{ display: "flex", justifyContent: "space-between", color: "#0e7a40" }}>
                  <span>You Save on MRP</span>
                  <strong>-{formatBDT(totalSavings)}</strong>
                </div>
              )}
              <div style={{ display: "flex", justifyContent: "space-between", color: "#6b7280" }}>
                <span>Shipping</span>
                <span>Calculated at checkout</span>
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  borderTop: "1px solid #e5e7eb",
                  paddingTop: "10px",
                  fontSize: "17px",
                  fontWeight: 800,
                }}
              >
                <span className="bn">সর্বমোট</span>
                <span style={{ color: "#f44e20" }}>{formatBDT(cartTotal)}</span>
              </div>
            </div>

            <div style={{ background: "#f0fdf4", border: "1px dashed #0e7a40", borderRadius: "7px", padding: "10px 12px", marginBottom: "14px", fontSize: "12px" }}>
              <div style={{ fontWeight: 700, color: "#065f46", display: "flex", alignItems: "center", gap: "5px", marginBottom: "4px" }}>
                <Tag size={13} /> Available Checkout Coupons:
              </div>
              {COUPONS.map((c) => (
                <div key={c.code} style={{ color: "#374151" }}>
                  • <strong>{c.code}</strong> — {c.label}
                </div>
              ))}
            </div>

            {user ? (
              <Link href="/checkout" className="btn-primary bn" style={{ width: "100%", padding: "11px" }}>
                চেকআউট ও পেমেন্ট করুন <ArrowRight size={16} />
              </Link>
            ) : (
              <button
                type="button"
                className="btn-primary bn"
                style={{ width: "100%", padding: "11px" }}
                onClick={() =>
                  openAuthModal(
                    "login",
                    "Please Login or Create an Account to complete your order."
                  )
                }
              >
                লগইন করে চেকআউট করুন <ArrowRight size={16} />
              </button>
            )}

            <div style={{ marginTop: "12px", display: "flex", alignItems: "center", justifyContent: "center", gap: "6px", fontSize: "11.5px", color: "#6b7280" }}>
              <ShieldCheck size={14} color="#0e7a40" />
              bKash · Nagad · Rocket · Visa/Mastercard · COD
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
