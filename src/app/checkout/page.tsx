"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  MapPin,
  CreditCard,
  Tag,
  Trash2,
  Truck,
  ShoppingBag,
} from "lucide-react";
import { Order, formatBDT } from "@/data/catalog";
import { useStore } from "@/context/StoreContext";

const DELIVERY_ZONES = [
  { id: "inside-dhaka" as const, label: "Inside Dhaka (ঢাকার ভেতরে)", fee: 70, eta: "24 Hours" },
  { id: "sub-dhaka" as const, label: "Sub-Dhaka (সাভার, গাজীপুর, নারায়ণগঞ্জ)", fee: 100, eta: "24–48 Hours" },
  { id: "outside-dhaka" as const, label: "Outside Dhaka (সারা বাংলাদেশ)", fee: 130, eta: "48–72 Hours" },
];

export default function CheckoutPage() {
  const {
    cart,
    cartTotal,
    updateQuantity,
    removeFromCart,
    placeOrder,
    user,
    showToast,
  } = useStore();

  const [customerName, setCustomerName] = useState(user?.name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [email, setEmail] = useState(user?.email || "");
  const [address, setAddress] = useState("");
  const [deliveryZone, setDeliveryZone] = useState<
    "inside-dhaka" | "sub-dhaka" | "outside-dhaka"
  >("inside-dhaka");
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "bkash" | "nagad">("cod");
  const [trxId, setTrxId] = useState("");

  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [couponError, setCouponError] = useState<string>("");
  const [formError, setFormError] = useState<string>("");
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const selectedZoneObj =
    DELIVERY_ZONES.find((z) => z.id === deliveryZone) || DELIVERY_ZONES[0];
  const deliveryCharge = cart.length > 0 ? selectedZoneObj.fee : 0;
  const discountAmount = appliedCoupon === "GIGA10" ? Math.round(cartTotal * 0.1) : 0;
  const grandTotal = Math.max(0, cartTotal - discountAmount + deliveryCharge);

  const handleApplyCoupon = () => {
    const code = couponInput.trim().toUpperCase();
    if (code === "GIGA10") {
      setAppliedCoupon("GIGA10");
      setCouponError("");
      showToast("কুপন GIGA10 প্রয়োগ হয়েছে — ১০% ছাড়!");
    } else {
      setAppliedCoupon(null);
      setCouponError("অবৈধ কুপন কোড! ১০% ছাড়ের জন্য GIGA10 ব্যবহার করুন।");
    }
  };

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) {
      setFormError("আপনার কার্টে কোনো পণ্য নেই।");
      return;
    }
    if (!customerName.trim() || !phone.trim() || !address.trim()) {
      setFormError("অনুগ্রহ করে আপনার নাম, মোবাইল নম্বর এবং পূর্ণ ঠিকানা দিন।");
      return;
    }
    if ((paymentMethod === "bkash" || paymentMethod === "nagad") && !trxId.trim()) {
      setFormError("বিকাশ/নগদ পেমেন্টের জন্য Transaction ID (TrxID) লিখুন।");
      return;
    }

    setFormError("");
    const order = placeOrder({
      customerName: customerName.trim(),
      phone: phone.trim(),
      email: email.trim() || undefined,
      address: address.trim(),
      deliveryZone,
      deliveryCharge,
      paymentMethod,
      trxId: trxId.trim() || undefined,
      couponCode: appliedCoupon || undefined,
      discountAmount,
    });
    setConfirmedOrder(order);
  };

  if (confirmedOrder) {
    return (
      <div className="container" style={{ padding: "40px 16px 64px", maxWidth: "740px" }}>
        <div className="panel-card" style={{ textAlign: "center", padding: "36px 26px" }}>
          <CheckCircle2 size={58} color="#0e7a40" style={{ margin: "0 auto 14px" }} />
          <h1 className="bn" style={{ margin: "0 0 8px", fontSize: "26px" }}>
            ধন্যবাদ! আপনার অর্ডার কনফার্ম হয়েছে
          </h1>
          <p style={{ color: "#4b5563", margin: "0 0 18px" }}>
            Order ID:{" "}
            <strong
              style={{
                background: "#fff2ed",
                color: "#f44e20",
                padding: "4px 12px",
                borderRadius: "6px",
                fontSize: "17px",
              }}
            >
              {confirmedOrder.id}
            </strong>
          </p>
          <div
            style={{
              background: "#f9fafb",
              border: "1px solid #e5e7eb",
              borderRadius: "10px",
              padding: "16px",
              textAlign: "left",
              marginBottom: "22px",
              fontSize: "14px",
            }}
          >
            <div><strong>Customer:</strong> {confirmedOrder.customerName} ({confirmedOrder.phone})</div>
            <div><strong>Address:</strong> {confirmedOrder.address}</div>
            <div><strong>Payment:</strong> {confirmedOrder.paymentMethod.toUpperCase()}</div>
            <div>
              <strong>Total Payable:</strong>{" "}
              <span style={{ color: "#f44e20", fontWeight: 800 }}>
                {formatBDT(confirmedOrder.total)}
              </span>
            </div>
          </div>
          <div style={{ display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap" }}>
            <Link
              href={`/order-track?id=${encodeURIComponent(confirmedOrder.id)}`}
              className="btn-primary bn"
            >
              অর্ডার ট্র্যাক করুন (Track Order)
            </Link>
            <Link href="/" className="btn-outline">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingTop: "20px" }}>
      <h1 className="bn" style={{ margin: "0 0 6px", fontSize: "24px", fontWeight: 800 }}>
        চেকআউট — শিপিং এবং বিলিং তথ্য
      </h1>
      <p style={{ margin: "0 0 22px", color: "#6b7280", fontSize: "14px" }}>
        Complete your order in under 30 seconds. Use code <strong>GIGA10</strong> for 10% OFF.
      </p>

      {cart.length === 0 ? (
        <div className="panel-card" style={{ textAlign: "center", padding: "52px 20px", marginBottom: "48px" }}>
          <ShoppingBag size={46} color="#9ca3af" style={{ margin: "0 auto 12px" }} />
          <h2 className="bn" style={{ justifyContent: "center" }}>
            আপনার শপিং কার্ট খালি!
          </h2>
          <p style={{ color: "#6b7280", marginBottom: "20px" }}>
            Add products from our catalog to proceed with checkout.
          </p>
          <Link href="/category/all" className="btn-primary bn">
            পণ্য দেখুন (Shop Now)
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmitOrder} className="checkout-grid">
          {/* Left: Shipping, Zone & Payment */}
          <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
            <div className="panel-card">
              <h2 className="bn">
                <MapPin size={20} color="#f44e20" />
                শিপিং এবং বিলিং তথ্য (Shipping & Billing Info)
              </h2>

              <div className="form-grid-2">
                <div className="form-group">
                  <label htmlFor="chk-name" className="bn">আপনার পূর্ণ নাম (Full Name) *</label>
                  <input
                    id="chk-name"
                    type="text"
                    required
                    className="input-field"
                    placeholder="e.g. MD Rakibul Islam"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="chk-phone" className="bn">মোবাইল নম্বর (Mobile Number) *</label>
                  <input
                    id="chk-phone"
                    type="tel"
                    required
                    className="input-field"
                    placeholder="01XXXXXXXXX"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="chk-email">Email (Optional)</label>
                <input
                  id="chk-email"
                  type="email"
                  className="input-field"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label htmlFor="chk-address" className="bn">সম্পূর্ণ ডেলিভারি ঠিকানা (Full Address) *</label>
                <textarea
                  id="chk-address"
                  rows={3}
                  required
                  className="input-field"
                  placeholder="House #, Road #, Area / Thana, District..."
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </div>
            </div>

            {/* Delivery Zone Selector */}
            <div className="panel-card">
              <h2 className="bn">
                <Truck size={20} color="#0e7a40" />
                ডেলিভারি এরিয়া নির্বাচন করুন (Delivery Zone)
              </h2>
              <div className="radio-option-grid">
                {DELIVERY_ZONES.map((zone) => (
                  <label
                    key={zone.id}
                    className={`radio-card ${deliveryZone === zone.id ? "selected" : ""}`}
                  >
                    <input
                      type="radio"
                      name="deliveryZone"
                      value={zone.id}
                      checked={deliveryZone === zone.id}
                      onChange={() => setDeliveryZone(zone.id)}
                      style={{ display: "none" }}
                    />
                    <div className="radio-card-title bn">{zone.label}</div>
                    <div className="radio-card-sub">
                      {formatBDT(zone.fee)} · {zone.eta}
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Payment Method */}
            <div className="panel-card">
              <h2 className="bn">
                <CreditCard size={20} color="#f44e20" />
                পেমেন্ট মেথড (Payment Method)
              </h2>
              <div className="radio-option-grid">
                <label className={`radio-card ${paymentMethod === "cod" ? "selected" : ""}`}>
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === "cod"}
                    onChange={() => setPaymentMethod("cod")}
                    style={{ display: "none" }}
                  />
                  <div className="radio-card-title">Cash on Delivery</div>
                  <div className="radio-card-sub bn">পণ্য হাতে পেয়ে পেমেন্ট</div>
                </label>

                <label className={`radio-card ${paymentMethod === "bkash" ? "selected" : ""}`}>
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === "bkash"}
                    onChange={() => setPaymentMethod("bkash")}
                    style={{ display: "none" }}
                  />
                  <div className="radio-card-title" style={{ color: "#db2777" }}>bKash Payment</div>
                  <div className="radio-card-sub">Merchant: 01711-000000</div>
                </label>

                <label className={`radio-card ${paymentMethod === "nagad" ? "selected" : ""}`}>
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === "nagad"}
                    onChange={() => setPaymentMethod("nagad")}
                    style={{ display: "none" }}
                  />
                  <div className="radio-card-title" style={{ color: "#ea580c" }}>Nagad Payment</div>
                  <div className="radio-card-sub">Merchant: 01811-000000</div>
                </label>
              </div>

              {(paymentMethod === "bkash" || paymentMethod === "nagad") && (
                <div className="form-group" style={{ marginTop: "14px", marginBottom: 0 }}>
                  <label htmlFor="chk-trxid">
                    {paymentMethod === "bkash" ? "bKash" : "Nagad"} Transaction ID (TrxID) *
                  </label>
                  <input
                    id="chk-trxid"
                    type="text"
                    className="input-field"
                    placeholder="e.g. BKX9845120A"
                    value={trxId}
                    onChange={(e) => setTrxId(e.target.value)}
                  />
                </div>
              )}
            </div>
          </div>

          {/* Right: Order Summary & Coupon */}
          <div className="panel-card" style={{ position: "sticky", top: "120px" }}>
            <h2 className="bn">অর্ডার সামারি (Order Summary)</h2>

            <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginBottom: "16px" }}>
              {cart.map((item) => (
                <div
                  key={`${item.productId}-${item.variant}`}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    paddingBottom: "10px",
                    borderBottom: "1px solid #f3f4f6",
                  }}
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    style={{
                      width: "52px",
                      height: "52px",
                      borderRadius: "6px",
                      border: "1px solid #e5e7eb",
                      objectFit: "contain",
                      flexShrink: 0,
                    }}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: "13px", fontWeight: 600 }}>{item.title}</div>
                    <div style={{ fontSize: "11.5px", color: "#6b7280" }}>{item.variant}</div>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: "4px" }}>
                      <div className="qty-mini">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.productId, item.variant, item.quantity - 1)
                          }
                        >
                          -
                        </button>
                        <span>{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.productId, item.variant, item.quantity + 1)
                          }
                        >
                          +
                        </button>
                      </div>
                      <strong style={{ color: "#f44e20", fontSize: "13.5px" }}>
                        {formatBDT(item.price * item.quantity)}
                      </strong>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFromCart(item.productId, item.variant)}
                    style={{ border: "none", background: "transparent", color: "#9ca3af", cursor: "pointer" }}
                    aria-label="Remove item"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>

            {/* Coupon Code Input */}
            <div style={{ marginBottom: "16px" }}>
              <label style={{ fontSize: "12.5px", fontWeight: 700, display: "flex", alignItems: "center", gap: "5px", marginBottom: "6px" }}>
                <Tag size={14} color="#0e7a40" />
                Coupon Code (Try: GIGA10)
              </label>
              <div style={{ display: "flex", gap: "8px" }}>
                <input
                  id="checkout-coupon-input"
                  type="text"
                  className="input-field"
                  placeholder="Enter GIGA10"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                />
                <button
                  type="button"
                  id="checkout-apply-coupon"
                  className="btn-green"
                  style={{ whiteSpace: "nowrap", padding: "9px 14px" }}
                  onClick={handleApplyCoupon}
                >
                  Apply
                </button>
              </div>
              {appliedCoupon && (
                <div style={{ color: "#0e7a40", fontSize: "12.5px", fontWeight: 600, marginTop: "6px" }}>
                  ✓ Coupon {appliedCoupon} applied (10% OFF)!
                </div>
              )}
              {couponError && (
                <div className="bn" style={{ color: "#dc2626", fontSize: "12.5px", marginTop: "6px" }}>
                  {couponError}
                </div>
              )}
            </div>

            {/* Totals Breakdown */}
            <div style={{ display: "flex", flexDirection: "column", gap: "8px", fontSize: "14px", borderTop: "1px solid #e5e7eb", paddingTop: "14px", marginBottom: "16px" }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>Subtotal</span>
                <strong>{formatBDT(cartTotal)}</strong>
              </div>
              {discountAmount > 0 && (
                <div style={{ display: "flex", justifyContent: "space-between", color: "#0e7a40" }}>
                  <span>Coupon Discount (GIGA10)</span>
                  <strong>-{formatBDT(discountAmount)}</strong>
                </div>
              )}
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>Delivery ({selectedZoneObj.id.replace("-", " ")})</span>
                <strong>{formatBDT(deliveryCharge)}</strong>
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  borderTop: "1px solid #e5e7eb",
                  paddingTop: "10px",
                  fontSize: "18px",
                  fontWeight: 800,
                }}
              >
                <span className="bn">সর্বমোট (Total)</span>
                <span style={{ color: "#f44e20" }}>{formatBDT(grandTotal)}</span>
              </div>
            </div>

            {formError && (
              <div
                className="bn"
                style={{
                  background: "#fef2f2",
                  border: "1px solid #fecaca",
                  color: "#b91c1c",
                  padding: "10px 12px",
                  borderRadius: "7px",
                  fontSize: "13px",
                  marginBottom: "14px",
                }}
              >
                {formError}
              </div>
            )}

            <button
              type="submit"
              id="checkout-confirm-btn"
              className="btn-primary bn"
              style={{ width: "100%", padding: "13px 20px", fontSize: "16px" }}
            >
              অর্ডার কনফার্ম করুন ({formatBDT(grandTotal)})
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
