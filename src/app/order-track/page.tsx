"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Search, Truck, Package, CheckCircle2, Clock, XCircle, Printer } from "lucide-react";
import { Order, OrderStatus, formatBDT } from "@/data/catalog";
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
  const initialId = searchParams.get("id") || "";

  return <OrderTrackInner key={initialId} initialId={initialId} />;
}

function OrderTrackInner({ initialId }: { initialId: string }) {
  const { findOrderById, orders, cancelOrder } = useStore();
  const [queryId, setQueryId] = useState(initialId);
  const [submittedId, setSubmittedId] = useState(initialId);
  const [remoteOrder, setRemoteOrder] = useState<Order | null>(null);

  const localOrder = submittedId ? findOrderById(submittedId) || null : null;

  useEffect(() => {
    let active = true;
    const trimmed = submittedId.trim();
    if (!trimmed || localOrder) {
      return;
    }
    fetch(`/api/orders?id=${encodeURIComponent(trimmed)}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!active) return;
        setRemoteOrder(data?.ok && data.order ? data.order : null);
      })
      .catch(() => {
        if (active) setRemoteOrder(null);
      });
    return () => {
      active = false;
    };
  }, [submittedId, localOrder]);

  const trackedOrder = localOrder || (remoteOrder && remoteOrder.id.toUpperCase() === submittedId.trim().toUpperCase() ? remoteOrder : null);
  const searched = submittedId.trim().length > 0;

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    setRemoteOrder(null);
    setSubmittedId(queryId.trim());
  };

  const currentStepIdx = trackedOrder ? STEPS.indexOf(trackedOrder.status) : -1;
  const canCancel =
    trackedOrder &&
    (trackedOrder.status === "Pending" || trackedOrder.status === "Confirmed");

  return (
    <div className="container" style={{ padding: "24px 14px 56px", maxWidth: "880px" }}>
      <div className="panel-card" style={{ marginBottom: "20px" }}>
        <h1 className="bn" style={{ margin: "0 0 6px", fontSize: "22px", fontWeight: 800, display: "flex", alignItems: "center", gap: "8px" }}>
          <Truck size={24} color="#f44e20" />
          অর্ডার ট্র্যাক করুন (Track Your Order)
        </h1>
        <p style={{ margin: "0 0 16px", color: "#6b7280", fontSize: "13.5px" }}>
          Enter your GigaMart BD Order ID (e.g., <strong>GM-2026-1001</strong>) to check live shipping status, download invoice, or cancel pending orders.
        </p>

        <form onSubmit={handleTrack} style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <input
            id="track-order-input"
            type="text"
            className="input-field"
            style={{ flex: 1, minWidth: "220px", fontSize: "14.5px" }}
            placeholder="Enter Order ID (e.g. GM-2026-1001)"
            value={queryId}
            onChange={(e) => setQueryId(e.target.value)}
          />
          <button type="submit" id="track-order-submit" className="btn-primary">
            <Search size={16} />
            Track Order
          </button>
        </form>

        <div style={{ marginTop: "12px", display: "flex", gap: "7px", flexWrap: "wrap", alignItems: "center", fontSize: "12px", color: "#6b7280" }}>
          <span>Quick Test IDs:</span>
          {orders.slice(0, 5).map((o) => (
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
                borderRadius: "5px",
                padding: "3px 9px",
                cursor: "pointer",
                fontWeight: 600,
                fontSize: "11.5px",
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
          <XCircle size={42} color="#dc2626" style={{ margin: "0 auto 10px" }} />
          <h2 style={{ justifyContent: "center" }}>Order Not Found</h2>
          <p className="bn" style={{ color: "#6b7280" }}>
            &ldquo;{queryId}&rdquo; আইডির কোনো অর্ডার পাওয়া যায়নি। সঠিক অর্ডার আইডি দিন (যেমন: GM-2026-1001)।
          </p>
        </div>
      )}

      {trackedOrder && (
        <div className="panel-card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px", borderBottom: "1px solid #e5e7eb", paddingBottom: "12px" }}>
            <div>
              <div style={{ fontSize: "12px", color: "#6b7280" }}>Order ID</div>
              <div style={{ fontSize: "19px", fontWeight: 800, color: "#f44e20" }}>{trackedOrder.id}</div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
              <span className={`status-pill status-${trackedOrder.status}`} style={{ fontSize: "12px", padding: "4px 12px" }}>
                {trackedOrder.status}
              </span>
              <Link href={`/invoice/${encodeURIComponent(trackedOrder.id)}`} className="btn-outline" style={{ fontSize: "12px", padding: "5px 10px" }}>
                <Printer size={13} /> Invoice
              </Link>
              {canCancel && (
                <button
                  type="button"
                  onClick={() => cancelOrder(trackedOrder.id)}
                  style={{
                    background: "#fef2f2",
                    color: "#dc2626",
                    border: "1px solid #fecaca",
                    borderRadius: "6px",
                    padding: "5px 10px",
                    fontSize: "12px",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  Cancel Order
                </button>
              )}
            </div>
          </div>

          {trackedOrder.status === "Cancelled" ? (
            <div style={{ background: "#fef2f2", color: "#991b1b", padding: "12px 14px", borderRadius: "8px", margin: "16px 0", fontWeight: 600, fontSize: "13px" }}>
              This order has been cancelled. {trackedOrder.paymentStatus === "Refunded" ? "Your paid amount is marked for refund." : ""}
            </div>
          ) : trackedOrder.status === "Returned" ? (
            <div style={{ background: "#f3e8ff", color: "#6b21a8", padding: "12px 14px", borderRadius: "8px", margin: "16px 0", fontWeight: 600, fontSize: "13px" }}>
              This order has been marked as Returned. {trackedOrder.paymentStatus === "Refunded" ? "Your payment is marked as Refunded." : ""}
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
                      {isDone ? <CheckCircle2 size={16} /> : idx + 1}
                    </div>
                    <div className="step-label">{step}</div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="form-grid-2" style={{ background: "#f9fafb", border: "1px solid #e5e7eb", borderRadius: "8px", padding: "14px", marginBottom: "18px", fontSize: "13px" }}>
            <div>
              <div style={{ fontWeight: 700, marginBottom: "5px", display: "flex", alignItems: "center", gap: "6px" }}>
                <Package size={14} color="#0e7a40" />
                Delivery Details
              </div>
              <div><strong>Name:</strong> {trackedOrder.customerName}</div>
              <div><strong>Phone:</strong> {trackedOrder.phone}</div>
              <div><strong>Address:</strong> {trackedOrder.address}</div>
            </div>
            <div>
              <div style={{ fontWeight: 700, marginBottom: "5px", display: "flex", alignItems: "center", gap: "6px" }}>
                <Clock size={14} color="#f44e20" />
                Payment &amp; Totals
              </div>
              <div>
                <strong>Payment:</strong>{" "}
                <span style={{ textTransform: "uppercase" }}>{trackedOrder.paymentMethod}</span>{" "}
                <span
                  style={{
                    background: trackedOrder.paymentStatus === "Paid" ? "#dcfce7" : "#fef3c7",
                    color: trackedOrder.paymentStatus === "Paid" ? "#166534" : "#92400e",
                    padding: "1px 7px",
                    borderRadius: "999px",
                    fontSize: "10.5px",
                    fontWeight: 700,
                  }}
                >
                  {trackedOrder.paymentStatus}
                </span>
              </div>
              {trackedOrder.trxId && (
                <div><strong>TrxID:</strong> <span style={{ color: "#0e7a40", fontWeight: 700 }}>{trackedOrder.trxId}</span></div>
              )}
              <div><strong>Delivery Charge:</strong> {formatBDT(trackedOrder.deliveryCharge)}</div>
              <div style={{ fontSize: "15.5px", fontWeight: 800, color: "#f44e20", marginTop: "4px" }}>
                Total: {formatBDT(trackedOrder.total)}
              </div>
            </div>
          </div>

          <h3 style={{ margin: "0 0 8px", fontSize: "14.5px" }}>Items in this Order</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {trackedOrder.items.map((item) => (
              <div
                key={`${item.productId}-${item.variant}`}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  padding: "8px 10px",
                  border: "1px solid #e5e7eb",
                  borderRadius: "7px",
                }}
              >
                <img
                  src={item.image}
                  alt={item.title}
                  style={{ width: "44px", height: "44px", objectFit: "contain", borderRadius: "5px" }}
                />
                <div style={{ flex: 1 }}>
                  <Link href={`/product/${item.slug}`} style={{ fontWeight: 600, fontSize: "13.5px" }}>
                    {item.title}
                  </Link>
                  <div style={{ fontSize: "11.5px", color: "#6b7280" }}>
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
