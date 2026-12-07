"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Printer, ArrowLeft, CheckCircle2 } from "lucide-react";
import { Order, formatBDT } from "@/data/catalog";
import { useStore } from "@/context/StoreContext";

export default function InvoicePage() {
  const params = useParams<{ id: string }>();
  const orderId = params?.id || "";
  const { findOrderById } = useStore();
  const localOrder = findOrderById(orderId);
  const [remoteOrder, setRemoteOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(!localOrder && Boolean(orderId));

  useEffect(() => {
    let active = true;
    if (localOrder || !orderId) return;
    fetch(`/api/orders?id=${encodeURIComponent(orderId)}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!active) return;
        setRemoteOrder(data?.ok && data.order ? data.order : null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [localOrder, orderId]);

  const order = localOrder || remoteOrder;

  if (loading) {
    return (
      <div className="container" style={{ padding: "52px 16px", textAlign: "center", color: "#6b7280" }}>
        Loading invoice {orderId}...
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container" style={{ padding: "52px 16px", textAlign: "center" }}>
        <h1>Invoice Not Found</h1>
        <p style={{ color: "#6b7280", marginBottom: "18px" }}>
          Order ID &ldquo;{orderId}&rdquo; was not found.
        </p>
        <Link href="/order-track" className="btn-primary">
          Track an Order
        </Link>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: "24px 14px 56px", maxWidth: "820px" }}>
      <div className="no-print" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px", flexWrap: "wrap", gap: "10px" }}>
        <Link href={`/order-track?id=${encodeURIComponent(order.id)}`} className="btn-outline">
          <ArrowLeft size={15} /> Back to Order Tracking
        </Link>
        <button type="button" className="btn-primary" onClick={() => window.print()}>
          <Printer size={15} /> Print / Download PDF Invoice
        </button>
      </div>

      <div className="panel-card invoice-sheet">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "16px", borderBottom: "2px solid #f44e20", paddingBottom: "16px", marginBottom: "20px" }}>
          <div>
            <img
              src="/images/gigamart-logo.png"
              alt="GigaMart BD"
              style={{ height: "42px", width: "auto", marginBottom: "6px" }}
            />
            <div style={{ fontSize: "12px", color: "#4b5563" }}>
              House # 6/14, Block # A, Lalmatia, Dhaka-1207, Bangladesh
              <br />
              Contact: +88- 01870-699677 · info@gigadigitalagency.com
            </div>
          </div>

          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: "20px", fontWeight: 800, color: "#111827" }}>TAX INVOICE</div>
            <div style={{ fontSize: "13px", fontWeight: 700, color: "#f44e20" }}>{order.id}</div>
            <div style={{ fontSize: "12px", color: "#6b7280" }}>
              Date: {new Date(order.createdAt).toLocaleDateString("en-GB")}
            </div>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "5px",
                marginTop: "6px",
                padding: "3px 10px",
                borderRadius: "999px",
                fontSize: "11.5px",
                fontWeight: 800,
                background: order.paymentStatus === "Paid" ? "#dcfce7" : "#fef3c7",
                color: order.paymentStatus === "Paid" ? "#166534" : "#92400e",
              }}
            >
              <CheckCircle2 size={13} />
              {order.paymentStatus.toUpperCase()}
            </div>
          </div>
        </div>

        <div className="form-grid-2" style={{ marginBottom: "20px", fontSize: "13px" }}>
          <div>
            <div style={{ fontSize: "11px", fontWeight: 700, color: "#6b7280", textTransform: "uppercase" }}>
              Bill &amp; Ship To
            </div>
            <div style={{ fontWeight: 700, fontSize: "14.5px", marginTop: "3px" }}>{order.customerName}</div>
            <div>Phone: {order.phone}</div>
            {order.email && <div>Email: {order.email}</div>}
            <div>{order.address}</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: "11px", fontWeight: 700, color: "#6b7280", textTransform: "uppercase" }}>
              Payment Details
            </div>
            <div style={{ marginTop: "3px" }}>
              Method: <strong style={{ textTransform: "uppercase" }}>{order.paymentMethod}</strong>
            </div>
            {order.trxId && (
              <div>
                TrxID: <strong style={{ color: "#0e7a40" }}>{order.trxId}</strong>
              </div>
            )}
            <div>Order Status: <strong>{order.status}</strong></div>
          </div>
        </div>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Product</th>
                <th>Variant</th>
                <th>Unit Price</th>
                <th>Qty</th>
                <th style={{ textAlign: "right" }}>Line Total</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item, idx) => (
                <tr key={`${item.productId}-${item.variant}`}>
                  <td>{idx + 1}</td>
                  <td>
                    <strong>{item.title}</strong>
                    <div style={{ fontSize: "11.5px", color: "#6b7280" }}>{item.brand}</div>
                  </td>
                  <td>{item.variant}</td>
                  <td>{formatBDT(item.price)}</td>
                  <td>{item.quantity}</td>
                  <td style={{ textAlign: "right", fontWeight: 700 }}>
                    {formatBDT(item.price * item.quantity)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={{ maxWidth: "300px", marginLeft: "auto", marginTop: "18px", display: "flex", flexDirection: "column", gap: "6px", fontSize: "13.5px" }}>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span>Subtotal</span>
            <strong>{formatBDT(order.subtotal)}</strong>
          </div>
          {order.discountAmount > 0 && (
            <div style={{ display: "flex", justifyContent: "space-between", color: "#0e7a40" }}>
              <span>Discount ({order.couponCode})</span>
              <strong>-{formatBDT(order.discountAmount)}</strong>
            </div>
          )}
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span>Delivery Charge</span>
            <strong>{formatBDT(order.deliveryCharge)}</strong>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", borderTop: "2px solid #111827", paddingTop: "8px", fontSize: "17px", fontWeight: 800 }}>
            <span>Grand Total</span>
            <span style={{ color: "#f44e20" }}>{formatBDT(order.total)}</span>
          </div>
        </div>

        <div style={{ marginTop: "26px", paddingTop: "12px", borderTop: "1px dashed #d1d5db", textAlign: "center", fontSize: "11.5px", color: "#6b7280" }}>
          Thank you for shopping with GigaMart BD! This is a computer-generated official invoice.
        </div>
      </div>
    </div>
  );
}
