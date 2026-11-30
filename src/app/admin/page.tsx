"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  TrendingUp,
  ShoppingBag,
  Package,
  CheckCircle2,
  Plus,
  Trash2,
  ExternalLink,
  Pencil,
  Save,
  X,
  Printer,
} from "lucide-react";
import {
  BRANDS,
  CATEGORIES,
  OrderStatus,
  Product,
  formatBDT,
} from "@/data/catalog";
import { useStore } from "@/context/StoreContext";
import AdminAuthGate from "@/components/AdminAuthGate";

const STATUS_OPTIONS: OrderStatus[] = [
  "Pending",
  "Confirmed",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
];

function AdminDashboardInner() {
  const {
    products,
    orders,
    updateOrderStatus,
    addProduct,
    updateProduct,
    deleteProduct,
  } = useStore();
  const [activeTab, setActiveTab] = useState<"orders" | "products">("orders");

  // Add Product Form State
  const [title, setTitle] = useState("");
  const [bnTitle, setBnTitle] = useState("");
  const [categorySlug, setCategorySlug] = useState(CATEGORIES[0].slug);
  const [brand, setBrand] = useState(BRANDS[0].name);
  const [price, setPrice] = useState("");
  const [oldPrice, setOldPrice] = useState("");
  const [stock, setStock] = useState("25");
  const [isHotDeal, setIsHotDeal] = useState(false);

  // Inline Edit Product State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editPrice, setEditPrice] = useState("");
  const [editOldPrice, setEditOldPrice] = useState("");
  const [editStock, setEditStock] = useState("");
  const [editHot, setEditHot] = useState(false);

  const totalRevenue = orders
    .filter((o) => o.status !== "Cancelled")
    .reduce((sum, o) => sum + o.total, 0);
  const paidRevenue = orders
    .filter((o) => o.paymentStatus === "Paid")
    .reduce((sum, o) => sum + o.total, 0);
  const lowStockCount = products.filter((p) => p.stock <= 15).length;

  const startEditing = (prod: Product) => {
    setEditingId(prod.id);
    setEditPrice(String(prod.price));
    setEditOldPrice(String(prod.oldPrice));
    setEditStock(String(prod.stock));
    setEditHot(Boolean(prod.isHotDeal));
  };

  const saveEdit = (id: string) => {
    const p = Number(editPrice);
    const oldP = Number(editOldPrice);
    const st = Number(editStock);
    if (!p || p <= 0) return;
    updateProduct(id, {
      price: p,
      oldPrice: oldP >= p ? oldP : p,
      stock: Math.max(0, st),
      isHotDeal: editHot,
    });
    setEditingId(null);
  };

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = Number(price);
    const numericOld = Number(oldPrice) || Math.round(numericPrice * 1.12);
    if (!title.trim() || !numericPrice || numericPrice <= 0) return;

    const categoryObj =
      CATEGORIES.find((c) => c.slug === categorySlug) || CATEGORIES[0];
    const slug = `${title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")}-${Date.now().toString().slice(-4)}`;
    const discountPercent =
      numericOld > numericPrice
        ? Math.round(((numericOld - numericPrice) / numericOld) * 100)
        : 0;

    const categorySample = products.find((p) => p.categorySlug === categorySlug);

    addProduct({
      slug,
      title: title.trim(),
      bnTitle: bnTitle.trim() || title.trim(),
      categorySlug,
      subcategory: categoryObj.subcategories[0] || "General",
      brand,
      price: numericPrice,
      oldPrice: numericOld,
      discountPercent,
      rating: 4.8,
      reviews: 1,
      stock: Number(stock) || 20,
      isHotDeal,
      isFeatured: true,
      image: categorySample?.image || "/images/products/aci-pure-soyabean-oil-5l.jpg",
      variants: ["Standard Pack"],
      description: `${title.trim()} by ${brand} — authentic stock available now at GigaMart BD.`,
      bnDescription: `${brand} এর আসল পণ্য — সারা বাংলাদেশে দ্রুত হোম ডেলিভারি।`,
      specs: [
        { label: "Brand", value: brand },
        { label: "Category", value: categoryObj.name },
        { label: "Warranty / Quality", value: "100% Authentic GigaMart BD" },
      ],
    });

    setTitle("");
    setBnTitle("");
    setPrice("");
    setOldPrice("");
    setStock("25");
    setIsHotDeal(false);
  };

  return (
    <div className="container" style={{ padding: "22px 14px 56px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px", marginBottom: "18px" }}>
        <div>
          <h1 style={{ margin: 0, fontSize: "22px", fontWeight: 800 }}>
            GigaMart BD — Live Admin Dashboard
          </h1>
          <p style={{ margin: "2px 0 0", color: "#6b7280", fontSize: "13px" }}>
            Manage orders, verified payments, live inventory edits, and catalog additions in real time.
          </p>
        </div>
        <div style={{ display: "flex", gap: "8px" }}>
          <button
            type="button"
            className={activeTab === "orders" ? "btn-primary" : "btn-outline"}
            onClick={() => setActiveTab("orders")}
          >
            Orders ({orders.length})
          </button>
          <button
            type="button"
            className={activeTab === "products" ? "btn-primary" : "btn-outline"}
            onClick={() => setActiveTab("products")}
          >
            Products ({products.length})
          </button>
        </div>
      </div>

      {/* Live Revenue & Inventory KPIs */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label" style={{ display: "flex", alignItems: "center", gap: "5px" }}>
            <TrendingUp size={14} color="#0e7a40" /> Total Order Volume
          </div>
          <div className="kpi-value" style={{ color: "#0e7a40" }}>
            {formatBDT(totalRevenue)}
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label" style={{ display: "flex", alignItems: "center", gap: "5px" }}>
            <CheckCircle2 size={14} color="#0e7a40" /> Collected (Paid)
          </div>
          <div className="kpi-value">{formatBDT(paidRevenue)}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label" style={{ display: "flex", alignItems: "center", gap: "5px" }}>
            <ShoppingBag size={14} color="#f44e20" /> Total Orders
          </div>
          <div className="kpi-value">{orders.length}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label" style={{ display: "flex", alignItems: "center", gap: "5px" }}>
            <Package size={14} color="#2563eb" /> Products ({lowStockCount} Low Stock)
          </div>
          <div className="kpi-value">{products.length}</div>
        </div>
      </div>

      {/* Tab 1: Orders & Payment Verification Management */}
      {activeTab === "orders" && (
        <div className="panel-card">
          <h2>Orders &amp; Payments (Live Sync)</h2>
          <div className="data-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Payment &amp; TrxID</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Update Status</th>
                  <th>Invoice</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td>
                      <Link
                        href={`/order-track?id=${encodeURIComponent(order.id)}`}
                        style={{ fontWeight: 700, color: "#f44e20", display: "inline-flex", alignItems: "center", gap: "4px" }}
                      >
                        {order.id}
                        <ExternalLink size={12} />
                      </Link>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{order.customerName}</div>
                      <div style={{ fontSize: "11.5px", color: "#6b7280" }}>{order.phone}</div>
                    </td>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                        <strong style={{ textTransform: "uppercase", fontSize: "12px" }}>
                          {order.paymentMethod}
                        </strong>
                        <span
                          style={{
                            fontSize: "10px",
                            fontWeight: 700,
                            padding: "1px 6px",
                            borderRadius: "999px",
                            background: order.paymentStatus === "Paid" ? "#dcfce7" : "#fef3c7",
                            color: order.paymentStatus === "Paid" ? "#166534" : "#92400e",
                          }}
                        >
                          {order.paymentStatus}
                        </span>
                      </div>
                      {order.trxId && (
                        <div style={{ fontSize: "11px", color: "#0e7a40", fontWeight: 600 }}>
                          {order.trxId}
                        </div>
                      )}
                    </td>
                    <td style={{ fontWeight: 700 }}>{formatBDT(order.total)}</td>
                    <td>
                      <span className={`status-pill status-${order.status}`}>
                        {order.status}
                      </span>
                    </td>
                    <td>
                      <select
                        aria-label={`Change status for ${order.id}`}
                        className="input-field"
                        style={{ padding: "5px 8px", fontSize: "12px", minWidth: "120px" }}
                        value={order.status}
                        onChange={(e) =>
                          updateOrderStatus(order.id, e.target.value as OrderStatus)
                        }
                      >
                        {STATUS_OPTIONS.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <Link
                        href={`/invoice/${encodeURIComponent(order.id)}`}
                        className="btn-outline"
                        style={{ padding: "4px 8px", fontSize: "11.5px" }}
                      >
                        <Printer size={12} /> View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Product Add, Inline Edit & Delete Management */}
      {activeTab === "products" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <form onSubmit={handleCreateProduct} className="panel-card">
            <h2>
              <Plus size={18} color="#0e7a40" /> Add New Product (Instant Storefront Sync)
            </h2>
            <div className="form-grid-2">
              <div className="form-group">
                <label htmlFor="adm-title">Product Title (English) *</label>
                <input
                  id="adm-title"
                  type="text"
                  required
                  className="input-field"
                  placeholder="e.g. Walton 1.5 Ton Inverter AC"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label htmlFor="adm-bntitle" className="bn">বাংলা নাম (Bangla Title)</label>
                <input
                  id="adm-bntitle"
                  type="text"
                  className="input-field bn"
                  placeholder="যেমন: ওয়ালটন ১.৫ টন ইনভার্টার এসি"
                  value={bnTitle}
                  onChange={(e) => setBnTitle(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label htmlFor="adm-cat">Category</label>
                <select
                  id="adm-cat"
                  className="input-field"
                  value={categorySlug}
                  onChange={(e) => setCategorySlug(e.target.value)}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="adm-brand">Brand</label>
                <select
                  id="adm-brand"
                  className="input-field"
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                >
                  {BRANDS.map((b) => (
                    <option key={b.slug} value={b.name}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="adm-price">Selling Price (৳) *</label>
                <input
                  id="adm-price"
                  type="number"
                  required
                  min={1}
                  className="input-field"
                  placeholder="e.g. 4990"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label htmlFor="adm-oldprice">Regular / Old Price (৳)</label>
                <input
                  id="adm-oldprice"
                  type="number"
                  min={0}
                  className="input-field"
                  placeholder="e.g. 5600"
                  value={oldPrice}
                  onChange={(e) => setOldPrice(e.target.value)}
                />
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "12px", marginTop: "6px" }}>
              <label style={{ display: "inline-flex", alignItems: "center", gap: "7px", fontSize: "13px", fontWeight: 600, cursor: "pointer" }}>
                <input
                  type="checkbox"
                  checked={isHotDeal}
                  onChange={(e) => setIsHotDeal(e.target.checked)}
                  style={{ accentColor: "#f44e20", width: "15px", height: "15px" }}
                />
                Feature in Homepage Hot Deals
              </label>

              <button type="submit" id="admin-add-product-btn" className="btn-green">
                <Plus size={16} /> Add Product to Store
              </button>
            </div>
          </form>

          <div className="panel-card">
            <h2>Live Inventory &amp; Pricing ({products.length} Products)</h2>
            <div className="data-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Brand</th>
                    <th>Price (৳)</th>
                    <th>Old Price</th>
                    <th>Stock</th>
                    <th>Hot Deal</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((prod) => {
                    const isEditing = editingId === prod.id;
                    return (
                      <tr key={prod.id}>
                        <td>
                          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                            <img
                              src={prod.image}
                              alt={prod.title}
                              style={{ width: "36px", height: "36px", objectFit: "contain", borderRadius: "5px", border: "1px solid #e5e7eb" }}
                            />
                            <div>
                              <Link href={`/product/${prod.slug}`} style={{ fontWeight: 600 }}>
                                {prod.title}
                              </Link>
                              <div className="bn" style={{ fontSize: "11px", color: "#6b7280" }}>
                                {prod.bnTitle}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td>{prod.brand}</td>
                        <td>
                          {isEditing ? (
                            <input
                              type="number"
                              className="input-field"
                              style={{ width: "84px", padding: "4px 6px" }}
                              value={editPrice}
                              onChange={(e) => setEditPrice(e.target.value)}
                            />
                          ) : (
                            <strong style={{ color: "#f44e20" }}>{formatBDT(prod.price)}</strong>
                          )}
                        </td>
                        <td>
                          {isEditing ? (
                            <input
                              type="number"
                              className="input-field"
                              style={{ width: "84px", padding: "4px 6px" }}
                              value={editOldPrice}
                              onChange={(e) => setEditOldPrice(e.target.value)}
                            />
                          ) : (
                            formatBDT(prod.oldPrice)
                          )}
                        </td>
                        <td>
                          {isEditing ? (
                            <input
                              type="number"
                              className="input-field"
                              style={{ width: "68px", padding: "4px 6px" }}
                              value={editStock}
                              onChange={(e) => setEditStock(e.target.value)}
                            />
                          ) : (
                            <span style={{ color: prod.stock <= 10 ? "#dc2626" : "#111827", fontWeight: 600 }}>
                              {prod.stock}
                            </span>
                          )}
                        </td>
                        <td>
                          {isEditing ? (
                            <input
                              type="checkbox"
                              checked={editHot}
                              onChange={(e) => setEditHot(e.target.checked)}
                            />
                          ) : prod.isHotDeal ? (
                            <span className="status-pill status-Shipped">Hot</span>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td>
                          <div style={{ display: "flex", gap: "6px" }}>
                            {isEditing ? (
                              <>
                                <button
                                  type="button"
                                  className="btn-green"
                                  style={{ padding: "4px 8px", fontSize: "11.5px" }}
                                  onClick={() => saveEdit(prod.id)}
                                >
                                  <Save size={12} /> Save
                                </button>
                                <button
                                  type="button"
                                  className="btn-outline"
                                  style={{ padding: "4px 7px", fontSize: "11.5px" }}
                                  onClick={() => setEditingId(null)}
                                >
                                  <X size={12} />
                                </button>
                              </>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  className="btn-outline"
                                  style={{ padding: "4px 8px", fontSize: "11.5px" }}
                                  onClick={() => startEditing(prod)}
                                >
                                  <Pencil size={12} /> Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => deleteProduct(prod.id)}
                                  style={{
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: "4px",
                                    background: "#fef2f2",
                                    color: "#dc2626",
                                    border: "1px solid #fecaca",
                                    borderRadius: "5px",
                                    padding: "4px 8px",
                                    fontSize: "11.5px",
                                    fontWeight: 600,
                                    cursor: "pointer",
                                  }}
                                >
                                  <Trash2 size={12} />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminDashboardPage() {
  return <AdminAuthGate>{() => <AdminDashboardInner />}</AdminAuthGate>;
}
