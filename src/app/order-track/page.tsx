"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Search, Truck, Package, CheckCircle2, Clock, XCircle } from "lucide-react";
import { OrderStatus, formatBDT } from "@/data/catalog";
import { useStore } from "@/context/StoreContext";

const STEPS: OrderStatus[] = [
  "Pending",
  "Confirmed",
  "Processing",
  "Shipped",
  "Delivered",
];

function OrderTrackContent() {
  const searchParams = useSearchParams();
  const initialId = searchParams.get("id") || "GM-2026-1001";

  return <OrderTrackInner key={initialId} initialId={initialId} />;
}

function OrderTrackInner({ initialId }: { initialId: string }) {
  const { findOrderById, orders } = useStore();
  const [queryId, setQueryId] = useState(initialId);
  const [submittedId, setSubmittedId] = useState(initialId);

  const trackedOrder = findOrderById(submittedId) || null;
  const searched = submittedId.trim().length > 0;

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittedId(queryId.trim());
  };

  const currentStepIdx = trackedOrder ? STEPS.indexOf(trackedOrder.status) : -1;

  return (
    <div className="container" style={{ padding: "28px 16px 56px", maxWidth: "880px" }}>
      <div className="panel-card" style={{ marginBottom: "24px" }}>
        <h1 className="bn" style={{ margin: "0 0 6px", fontSize: "24px", fontWeight: 800, display: "flex", alignItems: "center", gap: "10px" }}>
          <Truck size={26} color="#f44e20" />
          অর্ডার ট্র্যাক করুন (Track Your Order)
        </h1>
        <p style={{ margin: "0 0 18px", color: "#6b7280", fontSize: "14px" }}>
          Enter your GigaMart BD Order ID (e.g., <strong>GM-2026-1001</strong>) to check live shipping progress.
        </p>

        <form onSubmit={handleTrack} style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <input
            id="track-order-input"
            type="text"
            className="input-field"
            style={{ flex: 1, minWidth: "220px", fontSize: "15px" }}
            placeholder="Enter Order ID (e.g. GM-2026-1001)"
            value={queryId}
            onChange={(e) => setQueryId(e.target.value)}
          />
          <button type="submit" id="track-order-submit" className="btn-primary">
            <Search size={17} />
            Track Order
          </button>
        </form>

        <div style={{ marginTop: "12px", display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center", fontSize: "12.5px", color: "#6b7280" }}>
          <span>Quick Test IDs:</span>
          {orders.slice(0, 4).map((o) => (
            <button
              key={o.id}
              type="button"
              onClick={() => {
                setQueryId(o.id);
                setSubmittedId(o.id);
              }}
              style={{
                border: "1px solid #d1d5db",
                background: "#f9fafb",
                borderRadius: "6px",
                padding: "3px 10px",
                cursor: "pointer",
                fontWeight: 600,
                fontSize: "12px",
                color: "#111827",
              }}
            >
              {o.id}
            </button>
          ))}
        </div>
      </div>

      {searched && !trackedOrder && (
        <div className="panel-card" style={{ textAlign: "center", padding: "36px 20px" }}>
          <XCircle size={44} color="#dc2626" style={{ margin: "0 auto 10px" }} />
          <h2 style={{ justifyContent: "center" }}>Order Not Found</h2>
          <p className="bn" style={{ color: "#6b7280" }}>
            &ldquo;{queryId}&rdquo; আইডির কোনো অর্ডার পাওয়া যায়নি। অনুগ্রহ করে সঠিক অর্ডার আইডি দিন (যেমন: GM-2026-1001)।
          </p>
        </div>
      )}

      {trackedOrder && (
        <div className="panel-card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px", borderBottom: "1px solid #e5e7eb", paddingBottom: "14px" }}>
            <div>
              <div style={{ fontSize: "12.5px", color: "#6b7280" }}>Order ID</div>
              <div style={{ fontSize: "20px", fontWeight: 800, color: "#f44e20" }}>{trackedOrder.id}</div>
            </div>
            <span className={`status-pill status-${trackedOrder.status}`} style={{ fontSize: "13px", padding: "5px 14px" }}>
              {trackedOrder.status}
            </span>
          </div>

          {/* Visual 5-Step Progress Timeline */}
          {trackedOrder.status === "Cancelled" ? (
            <div style={{ background: "#fef2f2", color: "#991b1b", padding: "14px", borderRadius: "8px", margin: "18px 0", fontWeight: 600 }}>
              This order has been cancelled. Contact support at 09612-444262 for assistance.
            </div>
          ) : (
            <div className="stepper">
              {STEPS.map((step, idx) => {
                const isDone = idx < currentStepIdx;
                const isCurrent = idx === currentStepIdx;
                return (
                  <div
                    key={step}
                    className={`step-node ${isDone ? "done" : ""} ${isCurrent ? "current" : ""}`}
                  >
                    <div className="step-circle">
                      {isDone ? <CheckCircle2 size={18} /> : idx + 1}
                    </div>
                    <div className="step-label">{step}</div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Customer & Shipping Info */}
          <div className="form-grid-2" style={{ background: "#f9fafb", border: "1px solid #e5e7eb", borderRadius: "10px", padding: "16px", marginBottom: "20px", fontSize: "13.5px" }}>
            <div>
              <div style={{ fontWeight: 700, marginBottom: "6px", display: "flex", alignItems: "center", gap: "6px" }}>
                <Package size={15} color="#0e7a40" />
                Delivery Details
              </div>
              <div><strong>Name:</strong> {trackedOrder.customerName}</div>
              <div><strong>Phone:</strong> {trackedOrder.phone}</div>
              <div><strong>Address:</strong> {trackedOrder.address}</div>
            </div>
            <div>
              <div style={{ fontWeight: 700, marginBottom: "6px", display: "flex", alignItems: "center", gap: "6px" }}>
                <Clock size={15} color="#f44e20" />
                Payment & Totals
              </div>
              <div><strong>Payment:</strong> {trackedOrder.paymentMethod.toUpperCase()} {trackedOrder.trxId ? `(${trackedOrder.trxId})` : ""}</div>
              <div><strong>Delivery Charge:</strong> {formatBDT(trackedOrder.deliveryCharge)}</div>
              {trackedOrder.discountAmount > 0 && (
                <div style={{ color: "#0e7a40" }}>
                  <strong>Discount ({trackedOrder.couponCode}):</strong> -{formatBDT(trackedOrder.discountAmount)}
                </div>
              )}
              <div style={{ fontSize: "16px", fontWeight: 800, color: "#f44e20", marginTop: "4px" }}>
                Total: {formatBDT(trackedOrder.total)}
              </div>
            </div>
          </div>

          {/* Items Ordered */}
          <h3 style={{ margin: "0 0 10px", fontSize: "15px" }}>Items in this Order</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {trackedOrder.items.map((item) => (
              <div
                key={`${item.productId}-${item.variant}`}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  padding: "10px",
                  border: "1px solid #e5e7eb",
                  borderRadius: "8px",
                }}
              >
                <img
                  src={item.image}
                  alt={item.title}
                  style={{ width: "48px", height: "48px", objectFit: "contain", borderRadius: "6px" }}
                />
                <div style={{ flex: 1 }}>
                  <Link href={`/product/${item.slug}`} style={{ fontWeight: 600, fontSize: "14px" }}>
                    {item.title}
                  </Link>
                  <div style={{ fontSize: "12px", color: "#6b7280" }}>
                    {item.variant} × {item.quantity}
                  </div>
                </div>
                <strong style={{ color: "#111827" }}>
                  {formatBDT(item.price * item.quantity)}
                </strong>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function OrderTrackPage() {
  return (
    <Suspense fallback={<div className="container" style={{ padding: "40px 16px" }}>Loading order tracker...</div>}>
      <OrderTrackContent />
    </Suspense>
  );
}
