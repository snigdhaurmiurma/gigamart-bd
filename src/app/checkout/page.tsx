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
  Printer,
  ShieldCheck,
  Loader2,
  Lock,
} from "lucide-react";
import { COUPONS, Order, PaymentMethod, formatBDT } from "@/data/catalog";
import { useStore, UserProfile } from "@/context/StoreContext";
import PaymentGatewayModal from "@/components/PaymentGatewayModal";
import AuthExperience from "@/components/AuthExperience";

const DELIVERY_ZONES = [
  { id: "inside-dhaka" as const, label: "Inside Dhaka (ঢাকার ভেতরে)", fee: 70, eta: "24 Hours" },
  { id: "sub-dhaka" as const, label: "Sub-Dhaka (সাভার, গাজীপুর, নারায়ণগঞ্জ)", fee: 100, eta: "24–48 Hours" },
  { id: "outside-dhaka" as const, label: "Outside Dhaka (সারা বাংলাদেশ)", fee: 130, eta: "48–72 Hours" },
];

const PAYMENT_OPTIONS: {
  id: PaymentMethod;
  title: string;
  sub: string;
  color: string;
  badge: string;
}[] = [
  { id: "cod", title: "Cash on Delivery", sub: "পণ্য হাতে পেয়ে পেমেন্ট", color: "#111827", badge: "COD" },
  { id: "bkash", title: "bKash Payment", sub: "Instant Mobile Gateway", color: "#e2136e", badge: "MFS" },
  { id: "nagad", title: "Nagad Payment", sub: "Instant Mobile Gateway", color: "#ed1c24", badge: "MFS" },
  { id: "rocket", title: "Rocket (DBBL)", sub: "Mobile Banking Gateway", color: "#8c3494", badge: "MFS" },
  { id: "card", title: "Visa / Mastercard", sub: "SSLCommerz Secure Card", color: "#0e7a40", badge: "CARD" },
];

export default function CheckoutPage() {
  const { user } = useStore();

  if (!user) {
    return (
      <div className="container" style={{ padding: "28px 14px 60px", maxWidth: "490px" }}>
        <div
          style={{
            background: "linear-gradient(135deg, #fff5ef 0%, #effaf3 100%)",
            border: "1px solid #fed7aa",
            borderRadius: "10px",
            padding: "14px 16px",
            marginBottom: "16px",
            display: "flex",
            alignItems: "flex-start",
            gap: "10px",
          }}
        >
          <Lock size={19} color="#f85606" style={{ flexShrink: 0, marginTop: "2px" }} />
          <div>
            <div className="bn" style={{ fontWeight: 800, fontSize: "14.5px", color: "#111827" }}>
              অর্ডার সম্পন্ন করতে লগইন অথবা অ্যাকাউন্ট তৈরি করুন
            </div>
            <div style={{ fontSize: "12.5px", color: "#4b5563", marginTop: "2px" }}>
              Please sign in or create your free GigaMart BD account to confirm shipping &amp; payment.
            </div>
          </div>
        </div>
        <AuthExperience initialMode="login" />
      </div>
    );
  }

  return <CheckoutAuthenticatedInner key={user.phone || user.email} user={user} />;
}

function CheckoutAuthenticatedInner({ user }: { user: UserProfile }) {
  const {
    cart,
    cartTotal,
    updateQuantity,
    removeFromCart,
    placeOrder,
    addresses,
    showToast,
  } = useStore();

  const [customerName, setCustomerName] = useState(user.name || "");
  const [phone, setPhone] = useState(user.phone || "");
  const [email, setEmail] = useState(user.email || "");
  const [address, setAddress] = useState(addresses[0]?.address || "");
  const [deliveryZone, setDeliveryZone] = useState<
    "inside-dhaka" | "sub-dhaka" | "outside-dhaka"
  >(addresses[0]?.zone || "inside-dhaka");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("bkash");

  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [couponError, setCouponError] = useState<string>("");
  const [formError, setFormError] = useState<string>("");
  const [initiatingPay, setInitiatingPay] = useState(false);

  const [gatewaySession, setGatewaySession] = useState<{
    sessionId: string;
    method: "bkash" | "nagad" | "rocket" | "card";
  } | null>(null);

  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const selectedZoneObj =
    DELIVERY_ZONES.find((z) => z.id === deliveryZone) || DELIVERY_ZONES[0];

  const activeCouponRule = COUPONS.find((c) => c.code === appliedCoupon);
  const baseDelivery = cart.length > 0 ? selectedZoneObj.fee : 0;
  const deliveryCharge = activeCouponRule?.type === "freeship" ? 0 : baseDelivery;

  let discountAmount = 0;
  if (activeCouponRule?.type === "percent") {
    discountAmount = Math.round((cartTotal * activeCouponRule.value) / 100);
  } else if (activeCouponRule?.type === "fixed") {
    discountAmount = Math.min(cartTotal, activeCouponRule.value);
  }

  const grandTotal = Math.max(0, cartTotal - discountAmount + deliveryCharge);

  const applyCouponCode = (rawCode: string) => {
    const code = rawCode.trim().toUpperCase();
    const rule = COUPONS.find((c) => c.code === code);
    if (!rule) {
      setAppliedCoupon(null);
      setCouponError("অবৈধ কুপন! GIGA10, WELCOME100 অথবা FREESHIP ব্যবহার করুন।");
      return;
    }
    if (rule.minSubtotal && cartTotal < rule.minSubtotal) {
      setAppliedCoupon(null);
      setCouponError(`এই কুপনের জন্য ন্যূনতম ${formatBDT(rule.minSubtotal)} অর্ডার প্রয়োজন।`);
      return;
    }
    setAppliedCoupon(rule.code);
    setCouponInput(rule.code);
    setCouponError("");
    showToast(`কুপন ${rule.code} প্রয়োগ হয়েছে — ${rule.label}!`);
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) {
      setFormError("আপনার কার্টে কোনো পণ্য নেই।");
      return;
    }
    if (!customerName.trim() || !phone.trim() || !address.trim()) {
      setFormError("অনুগ্রহ করে আপনার নাম, মোবাইল নম্বর এবং পূর্ণ ঠিকানা দিন।");
      return;
    }

    setFormError("");

    // Cash on Delivery completes immediately
    if (paymentMethod === "cod") {
      setInitiatingPay(true);
      const order = await placeOrder({
        customerName: customerName.trim(),
        phone: phone.trim(),
        email: email.trim() || undefined,
        address: address.trim(),
        deliveryZone,
        deliveryCharge,
        paymentMethod: "cod",
        paymentStatus: "Pending COD",
        couponCode: appliedCoupon || undefined,
        discountAmount,
      });
      setInitiatingPay(false);
      if (order) setConfirmedOrder(order);
      return;
    }

    // Online payment methods (bKash / Nagad / Rocket / SSLCommerz Card) initiate a real gateway session
    setInitiatingPay(true);
    try {
      const res = await fetch("/api/payments/initiate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          method: paymentMethod,
          amount: grandTotal,
          customerName: customerName.trim(),
          phone: phone.trim(),
          email: email.trim() || undefined,
          address: address.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setFormError(data.error || "পেমেন্ট গেটওয়ে শুরু করা যায়নি। আবার চেষ্টা করুন।");
        setInitiatingPay(false);
        return;
      }

      if (data.mode === "live_redirect" && data.gatewayUrl) {
        window.location.assign(data.gatewayUrl);
        return;
      }

      setGatewaySession({
        sessionId: data.sessionId,
        method: paymentMethod,
      });
    } catch {
      setFormError("নেটওয়ার্ক ত্রুটি! অনুগ্রহ করে আবার চেষ্টা করুন।");
    } finally {
      setInitiatingPay(false);
    }
  };

  const handlePaymentSuccess = async ({
    transactionId,
    paidAt,
  }: {
    transactionId: string;
    paidAt: string;
  }) => {
    if (!gatewaySession) return;
    const order = await placeOrder({
      customerName: customerName.trim(),
      phone: phone.trim(),
      email: email.trim() || undefined,
      address: address.trim(),
      deliveryZone,
      deliveryCharge,
      paymentMethod: gatewaySession.method,
      paymentStatus: "Paid",
      paidAt,
      trxId: transactionId,
      couponCode: appliedCoupon || undefined,
      discountAmount,
    });
    setGatewaySession(null);
    if (order) setConfirmedOrder(order);
  };

  if (confirmedOrder) {
    return (
      <div className="container" style={{ padding: "36px 14px 64px", maxWidth: "740px" }}>
        <div className="panel-card" style={{ textAlign: "center", padding: "32px 24px" }}>
          <CheckCircle2 size={56} color="#0e7a40" style={{ margin: "0 auto 12px" }} />
          <h1 className="bn" style={{ margin: "0 0 6px", fontSize: "24px" }}>
            ধন্যবাদ! আপনার অর্ডার সফলভাবে কনফার্ম হয়েছে
          </h1>
          <p style={{ color: "#4b5563", margin: "0 0 18px" }}>
            Order ID:{" "}
            <strong
              style={{
                background: "#fff2ed",
                color: "#f44e20",
                padding: "3px 12px",
                borderRadius: "6px",
                fontSize: "16px",
              }}
            >
              {confirmedOrder.id}
            </strong>
          </p>
          <div
            style={{
              background: "#f9fafb",
              border: "1px solid #e5e7eb",
              borderRadius: "8px",
              padding: "16px",
              textAlign: "left",
              marginBottom: "20px",
              fontSize: "13.5px",
              display: "grid",
              gap: "5px",
            }}
          >
            <div><strong>Customer:</strong> {confirmedOrder.customerName} ({confirmedOrder.phone})</div>
            <div><strong>Address:</strong> {confirmedOrder.address}</div>
            <div>
              <strong>Payment:</strong>{" "}
              <span style={{ textTransform: "uppercase", fontWeight: 700 }}>
                {confirmedOrder.paymentMethod}
              </span>{" "}
              —{" "}
              <span
                style={{
                  background: confirmedOrder.paymentStatus === "Paid" ? "#dcfce7" : "#fef3c7",
                  color: confirmedOrder.paymentStatus === "Paid" ? "#166534" : "#92400e",
                  padding: "2px 8px",
                  borderRadius: "999px",
                  fontSize: "11.5px",
                  fontWeight: 700,
                }}
              >
                {confirmedOrder.paymentStatus}
              </span>
            </div>
            {confirmedOrder.trxId && (
              <div>
                <strong>Verified Transaction ID:</strong>{" "}
                <span style={{ color: "#0e7a40", fontWeight: 700 }}>{confirmedOrder.trxId}</span>
              </div>
            )}
            <div>
              <strong>Total Amount:</strong>{" "}
              <span style={{ color: "#f44e20", fontWeight: 800 }}>
                {formatBDT(confirmedOrder.total)}
              </span>
            </div>
          </div>

          <div style={{ display: "flex", gap: "10px", justifyContent: "center", flexWrap: "wrap" }}>
            <Link
              href={`/order-track?id=${encodeURIComponent(confirmedOrder.id)}`}
              className="btn-primary bn"
            >
              অর্ডার ট্র্যাক করুন (Track Order)
            </Link>
            <Link
              href={`/invoice/${encodeURIComponent(confirmedOrder.id)}`}
              className="btn-green"
            >
              <Printer size={15} /> Print / Download Invoice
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
    <div className="container" style={{ paddingTop: "18px" }}>
      <h1 className="bn" style={{ margin: "0 0 4px", fontSize: "22px", fontWeight: 800 }}>
        চেকআউট — শিপিং এবং বিলিং তথ্য
      </h1>
      <p style={{ margin: "0 0 18px", color: "#6b7280", fontSize: "13px" }}>
        Pay instantly via <strong>bKash, Nagad, Rocket, Visa/Mastercard</strong>, or <strong>Cash on Delivery</strong>.
      </p>

      {cart.length === 0 ? (
        <div className="panel-card" style={{ textAlign: "center", padding: "48px 20px", marginBottom: "48px" }}>
          <ShoppingBag size={44} color="#9ca3af" style={{ margin: "0 auto 10px" }} />
          <h2 className="bn" style={{ justifyContent: "center" }}>
            আপনার শপিং কার্ট খালি!
          </h2>
          <p style={{ color: "#6b7280", marginBottom: "18px" }}>
            Add products from our catalog to proceed with checkout.
          </p>
          <Link href="/category/all" className="btn-primary bn">
            পণ্য দেখুন (Shop Now)
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmitOrder} className="checkout-grid">
          {/* Left: Shipping, Saved Addresses, Zone & Payment */}
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <div className="panel-card">
              <h2 className="bn">
                <MapPin size={18} color="#f44e20" />
                শিপিং এবং বিলিং তথ্য (Shipping &amp; Billing Info)
              </h2>

              {/* Logged-in Customer's Own Saved Addresses */}
              {addresses.length > 0 && (
                <div style={{ marginBottom: "14px" }}>
                  <div style={{ fontSize: "12px", fontWeight: 700, color: "#4b5563", marginBottom: "6px" }}>
                    Your Saved Addresses:
                  </div>
                  <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                    {addresses.map((a) => (
                      <button
                        key={a.id}
                        type="button"
                        className="btn-outline"
                        style={{ fontSize: "11.5px", padding: "5px 10px" }}
                        onClick={() => {
                          setCustomerName(a.fullName);
                          setPhone(a.phone);
                          setAddress(a.address);
                          setDeliveryZone(a.zone);
                          showToast(`"${a.label}" ঠিকানা লোড হয়েছে!`);
                        }}
                      >
                        {a.label} ({a.phone})
                      </button>
                    ))}
                  </div>
                </div>
              )}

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
                <label htmlFor="chk-email">Email (For Digital Invoice)</label>
                <input
                  id="chk-email"
                  type="email"
                  className="input-field"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label htmlFor="chk-address" className="bn">সম্পূর্ণ ডেলিভারি ঠিকানা (Full Address) *</label>
                <textarea
                  id="chk-address"
                  rows={2}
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
                <Truck size={18} color="#0e7a40" />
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
                      {activeCouponRule?.type === "freeship" ? "FREE" : formatBDT(zone.fee)} · {zone.eta}
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Workable 5-Method Payment Gateway Selector */}
            <div className="panel-card">
              <h2 className="bn">
                <CreditCard size={18} color="#f44e20" />
                পেমেন্ট মেথড নির্বাচন করুন (Workable Payment Gateways)
              </h2>
              <div className="payment-methods-grid">
                {PAYMENT_OPTIONS.map((opt) => (
                  <label
                    key={opt.id}
                    className={`radio-card ${paymentMethod === opt.id ? "selected" : ""}`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === opt.id}
                      onChange={() => setPaymentMethod(opt.id)}
                      style={{ display: "none" }}
                    />
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "3px" }}>
                      <span className="radio-card-title" style={{ color: opt.color }}>
                        {opt.title}
                      </span>
                      <span
                        style={{
                          fontSize: "9.5px",
                          fontWeight: 800,
                          padding: "1px 5px",
                          borderRadius: "3px",
                          background: "#f3f4f6",
                          color: opt.color,
                        }}
                      >
                        {opt.badge}
                      </span>
                    </div>
                    <div className="bn" style={{ fontSize: "11px", color: "#6b7280" }}>
                      {opt.sub}
                    </div>
                  </label>
                ))}
              </div>
              <div style={{ marginTop: "10px", fontSize: "11.5px", color: "#4b5563", display: "flex", alignItems: "center", gap: "6px" }}>
                <ShieldCheck size={14} color="#0e7a40" />
                {paymentMethod === "cod"
                  ? "Inspect your parcel upon delivery and pay in cash to the rider."
                  : "Clicking the button on the right launches the live secure payment verification window."}
              </div>
            </div>
          </div>

          {/* Right: Order Summary & Coupons */}
          <div className="panel-card" style={{ position: "sticky", top: "110px" }}>
            <h2 className="bn">অর্ডার সামারি (Order Summary)</h2>

            <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginBottom: "14px" }}>
              {cart.map((item) => (
                <div
                  key={`${item.productId}-${item.variant}`}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    paddingBottom: "8px",
                    borderBottom: "1px solid #f3f4f6",
                  }}
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    style={{
                      width: "46px",
                      height: "46px",
                      borderRadius: "5px",
                      border: "1px solid #e5e7eb",
                      objectFit: "contain",
                      flexShrink: 0,
                    }}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: "12.5px", fontWeight: 600 }}>{item.title}</div>
                    <div style={{ fontSize: "11px", color: "#6b7280" }}>{item.variant}</div>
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
                      <strong style={{ color: "#f44e20", fontSize: "13px" }}>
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
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>

            {/* Coupon Code Input + 1-Click Chips */}
            <div style={{ marginBottom: "14px" }}>
              <label style={{ fontSize: "12px", fontWeight: 700, display: "flex", alignItems: "center", gap: "5px", marginBottom: "5px" }}>
                <Tag size={13} color="#0e7a40" />
                Promo Coupon
              </label>
              <div style={{ display: "flex", gap: "6px" }}>
                <input
                  id="checkout-coupon-input"
                  type="text"
                  className="input-field"
                  placeholder="GIGA10 / WELCOME100 / FREESHIP"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                />
                <button
                  type="button"
                  id="checkout-apply-coupon"
                  className="btn-green"
                  style={{ whiteSpace: "nowrap", padding: "7px 12px" }}
                  onClick={() => applyCouponCode(couponInput)}
                >
                  Apply
                </button>
              </div>
              <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginTop: "6px" }}>
                {COUPONS.map((c) => (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => applyCouponCode(c.code)}
                    style={{
                      fontSize: "10.5px",
                      fontWeight: 700,
                      border: "1px dashed #0e7a40",
                      background: appliedCoupon === c.code ? "#0e7a40" : "#ebf7f0",
                      color: appliedCoupon === c.code ? "#fff" : "#0e7a40",
                      borderRadius: "4px",
                      padding: "2px 7px",
                      cursor: "pointer",
                    }}
                  >
                    {c.code}
                  </button>
                ))}
              </div>
              {couponError && (
                <div className="bn" style={{ color: "#dc2626", fontSize: "12px", marginTop: "5px" }}>
                  {couponError}
                </div>
              )}
            </div>

            {/* Totals Breakdown */}
            <div style={{ display: "flex", flexDirection: "column", gap: "7px", fontSize: "13.5px", borderTop: "1px solid #e5e7eb", paddingTop: "12px", marginBottom: "14px" }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>Subtotal</span>
                <strong>{formatBDT(cartTotal)}</strong>
              </div>
              {discountAmount > 0 && (
                <div style={{ display: "flex", justifyContent: "space-between", color: "#0e7a40" }}>
                  <span>Coupon ({appliedCoupon})</span>
                  <strong>-{formatBDT(discountAmount)}</strong>
                </div>
              )}
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>Delivery ({selectedZoneObj.id.replace("-", " ")})</span>
                <strong>{deliveryCharge === 0 ? "FREE" : formatBDT(deliveryCharge)}</strong>
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  borderTop: "1px solid #e5e7eb",
                  paddingTop: "9px",
                  fontSize: "17px",
                  fontWeight: 800,
                }}
              >
                <span className="bn">সর্বমোট (Total)</span>
                <span style={{ color: "#f44e20" }}>{formatBDT(grandTotal)}</span>
              </div>
            </div>

            {formError && <div className="payment-error-box bn">{formError}</div>}

            <button
              type="submit"
              id="checkout-confirm-btn"
              disabled={initiatingPay}
              className="btn-primary bn"
              style={{ width: "100%", padding: "11px 18px", fontSize: "15px" }}
            >
              {initiatingPay ? (
                <>
                  <Loader2 size={16} className="spin-icon" /> Connecting Gateway...
                </>
              ) : paymentMethod === "cod" ? (
                <>অর্ডার কনফার্ম করুন ({formatBDT(grandTotal)})</>
              ) : (
                <>
                  Pay {formatBDT(grandTotal)} via {paymentMethod.toUpperCase()} →
                </>
              )}
            </button>
          </div>
        </form>
      )}

      {/* Live Interactive Payment Gateway Modal (bKash / Nagad / Rocket / SSLCommerz Card) */}
      {gatewaySession && (
        <PaymentGatewayModal
          method={gatewaySession.method}
          amount={grandTotal}
          sessionId={gatewaySession.sessionId}
          customerName={customerName}
          defaultPhone={phone}
          onSuccess={handlePaymentSuccess}
          onClose={() => setGatewaySession(null)}
        />
      )}
    </div>
  );
}
