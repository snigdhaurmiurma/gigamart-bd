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
  Printer,
  Search,
  Copy,
  Flame,
  MessageSquare,
  Settings,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  Palette,
  Layers,
  X,
} from "lucide-react";
import {
  COUPONS,
  OrderStatus,
  Product,
  formatBDT,
} from "@/data/catalog";
import { useStore } from "@/context/StoreContext";
import AdminAuthGate, { IntegrationStatus } from "@/components/AdminAuthGate";
import AdminProductModal from "@/components/AdminProductModal";

const STATUS_OPTIONS: OrderStatus[] = [
  "Pending",
  "Confirmed",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
];

function AdminDashboardInner({
  integrations,
}: {
  integrations: IntegrationStatus | null;
}) {
  const {
    categories,
    addSubcategory,
    removeSubcategory,
    products,
    orders,
    contactMessages,
    updateOrderStatus,
    deleteOrder,
    addProduct,
    updateProduct,
    deleteProduct,
    duplicateProduct,
    resetDefaultProducts,
    toggleMessageStatus,
    deleteContactMessage,
  } = useStore();

  const [activeTab, setActiveTab] = useState<
    "products" | "subcategories" | "orders" | "messages" | "settings"
  >("products");
  const [newSubcatBySlug, setNewSubcatBySlug] = useState<Record<string, string>>({});

  // Product Manager Filters & Modal State
  const [prodSearch, setProdSearch] = useState("");
  const [prodCatFilter, setProdCatFilter] = useState("all");
  const [hotOnlyFilter, setHotOnlyFilter] = useState(false);
  const [editorModal, setEditorModal] = useState<{
    mode: "create" | "edit";
    product?: Product;
  } | null>(null);
  const [confirmDeleteProdId, setConfirmDeleteProdId] = useState<string | null>(null);

  // Order Manager Filters & Expanded Row
  const [orderSearch, setOrderSearch] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState<"ALL" | OrderStatus>("ALL");
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  // Reset confirmation
  const [confirmReset, setConfirmReset] = useState(false);

  const totalRevenue = orders
    .filter((o) => o.status !== "Cancelled")
    .reduce((sum, o) => sum + o.total, 0);
  const paidRevenue = orders
    .filter((o) => o.paymentStatus === "Paid")
    .reduce((sum, o) => sum + o.total, 0);
  const lowStockCount = products.filter((p) => p.stock <= 15).length;
  const unreadMsgCount = contactMessages.filter((m) => m.status === "New").length;

  const filteredProducts = products.filter((p) => {
    const q = prodSearch.trim().toLowerCase();
    const matchesSearch =
      !q ||
      p.title.toLowerCase().includes(q) ||
      p.bnTitle.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q) ||
      p.subcategory.toLowerCase().includes(q);
    const matchesCat = prodCatFilter === "all" || p.categorySlug === prodCatFilter;
    const matchesHot = !hotOnlyFilter || Boolean(p.isHotDeal);
    return matchesSearch && matchesCat && matchesHot;
  });

  const filteredOrders = orders.filter((o) => {
    const q = orderSearch.trim().toLowerCase();
    const matchesSearch =
      !q ||
      o.id.toLowerCase().includes(q) ||
      o.customerName.toLowerCase().includes(q) ||
      o.phone.toLowerCase().includes(q);
    const matchesStatus = orderStatusFilter === "ALL" || o.status === orderStatusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleSaveProduct = (data: Omit<Product, "id">, existingId?: string) => {
    if (existingId) {
      updateProduct(existingId, data);
    } else {
      addProduct(data);
    }
  };

  return (
    <div className="container" style={{ padding: "22px 14px 64px" }}>
      {/* Admin Title & Primary Actions */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "12px",
          marginBottom: "18px",
        }}
      >
        <div>
          <h1 style={{ margin: 0, fontSize: "23px", fontWeight: 800 }}>
            GigaMart BD — Private Admin Control Center
          </h1>
          <p style={{ margin: "2px 0 0", color: "#64748b", fontSize: "13px" }}>
            Add products manually, manage subcategories &amp; brands (including No Brand), edit photos/colors/discounts, and track orders live.
          </p>
        </div>

        <button
          type="button"
          id="admin-open-add-modal-btn"
          className="btn-green"
          style={{ padding: "10px 18px", fontSize: "13.5px" }}
          onClick={() => setEditorModal({ mode: "create" })}
        >
          <Plus size={16} /> Add New Product
        </button>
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
            <ShoppingBag size={14} color="#f85606" /> Total Orders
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

      {/* Admin Navigation Tabs */}
      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "16px" }}>
        <button
          type="button"
          className={activeTab === "products" ? "btn-primary" : "btn-outline"}
          onClick={() => setActiveTab("products")}
        >
          <Package size={15} /> Products ({products.length})
        </button>
        <button
          type="button"
          className={activeTab === "subcategories" ? "btn-primary" : "btn-outline"}
          onClick={() => setActiveTab("subcategories")}
        >
          <Layers size={15} /> Subcategories ({categories.reduce((s, c) => s + c.subcategories.length, 0)})
        </button>
        <button
          type="button"
          className={activeTab === "orders" ? "btn-primary" : "btn-outline"}
          onClick={() => setActiveTab("orders")}
        >
          <ShoppingBag size={15} /> Orders ({orders.length})
        </button>
        <button
          type="button"
          className={activeTab === "messages" ? "btn-primary" : "btn-outline"}
          onClick={() => setActiveTab("messages")}
        >
          <MessageSquare size={15} /> Messages ({unreadMsgCount} New)
        </button>
        <button
          type="button"
          className={activeTab === "settings" ? "btn-primary" : "btn-outline"}
          onClick={() => setActiveTab("settings")}
        >
          <Settings size={15} /> Store Settings
        </button>
      </div>

      {/* ==================== TAB 1: FULL PRODUCTS MANAGER ==================== */}
      {activeTab === "products" && (
        <div className="panel-card">
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "10px",
              marginBottom: "14px",
            }}
          >
            <h2 style={{ margin: 0 }}>
              Product Catalog Manager ({filteredProducts.length} shown)
            </h2>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
              <div style={{ position: "relative" }}>
                <Search
                  size={14}
                  style={{
                    position: "absolute",
                    left: "10px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    color: "#9ca3af",
                  }}
                />
                <input
                  type="text"
                  className="input-field"
                  style={{ paddingLeft: "30px", width: "220px" }}
                  placeholder="Search product or brand..."
                  value={prodSearch}
                  onChange={(e) => setProdSearch(e.target.value)}
                />
              </div>

              <select
                className="input-field"
                style={{ width: "auto", minWidth: "160px" }}
                value={prodCatFilter}
                onChange={(e) => setProdCatFilter(e.target.value)}
                aria-label="Filter by category"
              >
                <option value="all">All Categories</option>
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>

              <button
                type="button"
                className={hotOnlyFilter ? "btn-primary" : "btn-outline"}
                onClick={() => setHotOnlyFilter((v) => !v)}
              >
                <Flame size={14} /> Hot Deals Only
              </button>
            </div>
          </div>

          <div className="data-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Product &amp; Variants</th>
                  <th>Category / Subcategory / Brand</th>
                  <th>Price &amp; Discount</th>
                  <th>Quick Stock</th>
                  <th>Hot Deal</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((prod) => (
                  <tr key={prod.id}>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                        <img
                          src={prod.image}
                          alt={prod.title}
                          style={{
                            width: "46px",
                            height: "46px",
                            objectFit: "cover",
                            borderRadius: "6px",
                            border: "1px solid #e5e7eb",
                            flexShrink: 0,
                          }}
                        />
                        <div style={{ minWidth: "180px" }}>
                          <div style={{ fontWeight: 700, fontSize: "13px" }}>{prod.title}</div>
                          <div className="bn" style={{ fontSize: "11px", color: "#6b7280" }}>
                            {prod.bnTitle}
                          </div>
                          <div style={{ display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap", marginTop: "3px" }}>
                            {prod.colors && prod.colors.length > 0 && (
                              <span style={{ display: "inline-flex", alignItems: "center", gap: "3px", fontSize: "10.5px", color: "#4b5563" }}>
                                <Palette size={11} />
                                {prod.colors.map((c) => (
                                  <span
                                    key={c.name}
                                    title={c.name}
                                    style={{
                                      width: "10px",
                                      height: "10px",
                                      borderRadius: "50%",
                                      background: c.hex,
                                      border: "1px solid rgba(0,0,0,0.2)",
                                      display: "inline-block",
                                    }}
                                  />
                                ))}
                              </span>
                            )}
                            <span style={{ fontSize: "10.5px", color: "#64748b" }}>
                              {prod.variants.length} variant(s)
                            </span>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600, fontSize: "12.5px" }}>
                        {prod.brand === "No Brand" ? (
                          <span style={{ color: "#64748b", fontStyle: "italic" }}>No Brand</span>
                        ) : (
                          prod.brand
                        )}
                      </div>
                      <div style={{ fontSize: "11px", color: "#334155" }}>
                        {categories.find((c) => c.slug === prod.categorySlug)?.name || prod.categorySlug}
                      </div>
                      <div style={{ fontSize: "10.5px", color: "#0e7a40", fontWeight: 600 }}>
                        ↳ {prod.subcategory}
                      </div>
                    </td>
                    <td>
                      <strong style={{ color: "#f85606", fontSize: "14px" }}>
                        {formatBDT(prod.price)}
                      </strong>
                      {prod.oldPrice > prod.price && (
                        <div style={{ fontSize: "11px", color: "#6b7280" }}>
                          <span style={{ textDecoration: "line-through" }}>
                            {formatBDT(prod.oldPrice)}
                          </span>{" "}
                          <span style={{ color: "#0e7a40", fontWeight: 700 }}>
                            -{prod.discountPercent}%
                          </span>
                        </div>
                      )}
                    </td>
                    <td>
                      <div style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
                        <button
                          type="button"
                          className="btn-outline"
                          style={{ padding: "2px 6px", fontSize: "11px" }}
                          onClick={() =>
                            updateProduct(prod.id, { stock: Math.max(0, prod.stock - 5) })
                          }
                          title="Decrease stock by 5"
                        >
                          -5
                        </button>
                        <strong
                          style={{
                            minWidth: "28px",
                            textAlign: "center",
                            color: prod.stock <= 10 ? "#dc2626" : "#111827",
                          }}
                        >
                          {prod.stock}
                        </strong>
                        <button
                          type="button"
                          className="btn-outline"
                          style={{ padding: "2px 6px", fontSize: "11px" }}
                          onClick={() => updateProduct(prod.id, { stock: prod.stock + 5 })}
                          title="Increase stock by 5"
                        >
                          +5
                        </button>
                      </div>
                    </td>
                    <td>
                      <button
                        type="button"
                        onClick={() =>
                          updateProduct(prod.id, { isHotDeal: !prod.isHotDeal })
                        }
                        className={`status-pill ${
                          prod.isHotDeal ? "status-Shipped" : "status-Pending"
                        }`}
                        style={{
                          border: "none",
                          cursor: "pointer",
                          background: prod.isHotDeal ? "#ffedd5" : "#f3f4f6",
                          color: prod.isHotDeal ? "#c2410c" : "#6b7280",
                        }}
                        title="Toggle Hot Deal status"
                      >
                        {prod.isHotDeal ? "Hot Deal ✓" : "Regular"}
                      </button>
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: "5px", flexWrap: "wrap" }}>
                        <button
                          type="button"
                          className="btn-primary"
                          style={{ padding: "5px 9px", fontSize: "11.5px" }}
                          onClick={() => setEditorModal({ mode: "edit", product: prod })}
                        >
                          <Pencil size={12} /> Edit All
                        </button>
                        <button
                          type="button"
                          className="btn-outline"
                          style={{ padding: "5px 7px", fontSize: "11.5px" }}
                          title="Duplicate Product"
                          onClick={() => duplicateProduct(prod.id)}
                        >
                          <Copy size={12} />
                        </button>
                        <Link
                          href={`/product/${prod.slug}`}
                          target="_blank"
                          className="btn-outline"
                          style={{ padding: "5px 7px", fontSize: "11.5px" }}
                          title="View live on storefront"
                        >
                          <ExternalLink size={12} />
                        </Link>
                        {confirmDeleteProdId === prod.id ? (
                          <button
                            type="button"
                            className="btn-danger-soft"
                            style={{ background: "#dc2626", color: "#fff" }}
                            onClick={() => {
                              deleteProduct(prod.id);
                              setConfirmDeleteProdId(null);
                            }}
                          >
                            Confirm?
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="btn-danger-soft"
                            title="Delete product"
                            onClick={() => setConfirmDeleteProdId(prod.id)}
                          >
                            <Trash2 size={12} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ==================== TAB: SUBCATEGORIES MANAGER ==================== */}
      {activeTab === "subcategories" && (
        <div className="panel-card">
          <div style={{ marginBottom: "14px" }}>
            <h2 style={{ margin: "0 0 4px" }}>
              Categories &amp; Subcategories Manager ({categories.length} Categories)
            </h2>
            <p style={{ margin: 0, fontSize: "12.5px", color: "#64748b" }}>
              Add or remove subcategories for any existing category. Changes sync immediately to the Homepage sidebar menu, Category filter bar, and Product Editor.
            </p>
          </div>

          <div className="admin-subcat-grid">
            {categories.map((cat) => {
              const catProdCount = products.filter((p) => p.categorySlug === cat.slug).length;
              const inputVal = newSubcatBySlug[cat.slug] || "";
              return (
                <div key={cat.slug} className="admin-subcat-card">
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px" }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: "14px", color: "#0f172a" }}>
                        {cat.name}
                      </div>
                      <div className="bn" style={{ fontSize: "11.5px", color: "#64748b" }}>
                        {cat.bnName}
                      </div>
                    </div>
                    <span className="status-pill status-Confirmed">
                      {catProdCount} products
                    </span>
                  </div>

                  <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                    {cat.subcategories.map((sub) => (
                      <span key={sub} className="admin-tag-chip">
                        {sub}
                        <button
                          type="button"
                          onClick={() => removeSubcategory(cat.slug, sub)}
                          aria-label={`Remove ${sub} from ${cat.name}`}
                          title="Remove subcategory"
                        >
                          <X size={11} />
                        </button>
                      </span>
                    ))}
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!inputVal.trim()) return;
                      addSubcategory(cat.slug, inputVal);
                      setNewSubcatBySlug((prev) => ({ ...prev, [cat.slug]: "" }));
                    }}
                    style={{ display: "flex", gap: "6px", marginTop: "auto" }}
                  >
                    <input
                      type="text"
                      className="input-field"
                      placeholder={`Add subcategory to ${cat.name}...`}
                      value={inputVal}
                      onChange={(e) =>
                        setNewSubcatBySlug((prev) => ({
                          ...prev,
                          [cat.slug]: e.target.value,
                        }))
                      }
                    />
                    <button type="submit" className="btn-green" style={{ padding: "0 12px", whiteSpace: "nowrap" }}>
                      <Plus size={14} /> Add
                    </button>
                  </form>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ==================== TAB 2: ORDERS & PAYMENT MANAGEMENT ==================== */}
      {activeTab === "orders" && (
        <div className="panel-card">
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "10px",
              marginBottom: "14px",
            }}
          >
            <h2 style={{ margin: 0 }}>Orders &amp; Payments ({filteredOrders.length})</h2>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              <input
                type="text"
                className="input-field"
                style={{ width: "210px" }}
                placeholder="Search Order ID, Name, Phone..."
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
              />
              <select
                className="input-field"
                style={{ width: "auto" }}
                value={orderStatusFilter}
                onChange={(e) => setOrderStatusFilter(e.target.value as "ALL" | OrderStatus)}
                aria-label="Filter orders by status"
              >
                <option value="ALL">All Statuses</option>
                {STATUS_OPTIONS.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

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
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order) => {
                  const isExpanded = expandedOrderId === order.id;
                  return (
                    <React.Fragment key={order.id}>
                      <tr>
                        <td>
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedOrderId(isExpanded ? null : order.id)
                            }
                            style={{
                              border: "none",
                              background: "transparent",
                              color: "#f85606",
                              fontWeight: 800,
                              cursor: "pointer",
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "4px",
                              padding: 0,
                            }}
                          >
                            {order.id}
                            {isExpanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                          </button>
                          <div style={{ fontSize: "11px", color: "#64748b" }}>
                            {order.items.length} item(s)
                          </div>
                        </td>
                        <td>
                          <div style={{ fontWeight: 600 }}>{order.customerName}</div>
                          <div style={{ fontSize: "11.5px", color: "#6b7280" }}>
                            {order.phone}
                          </div>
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
                                background:
                                  order.paymentStatus === "Paid" ? "#dcfce7" : "#fef3c7",
                                color:
                                  order.paymentStatus === "Paid" ? "#166534" : "#92400e",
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
                          <div style={{ display: "flex", gap: "5px" }}>
                            <Link
                              href={`/invoice/${encodeURIComponent(order.id)}`}
                              target="_blank"
                              className="btn-outline"
                              style={{ padding: "4px 8px", fontSize: "11.5px" }}
                            >
                              <Printer size={12} /> Invoice
                            </Link>
                            <button
                              type="button"
                              className="btn-danger-soft"
                              title="Delete order"
                              onClick={() => deleteOrder(order.id)}
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                        </td>
                      </tr>
                      {isExpanded && (
                        <tr>
                          <td colSpan={7} style={{ background: "#f8fafc", padding: "12px 16px" }}>
                            <div style={{ fontSize: "12.5px", marginBottom: "8px" }}>
                              <strong>Delivery Address:</strong> {order.address} ({order.deliveryZone}) ·{" "}
                              <strong>Shipping:</strong> {formatBDT(order.deliveryCharge)}
                              {order.couponCode && (
                                <>
                                  {" "}
                                  · <strong>Coupon:</strong> {order.couponCode} (-{formatBDT(order.discountAmount)})
                                </>
                              )}
                            </div>
                            <div style={{ display: "grid", gap: "6px" }}>
                              {order.items.map((item) => (
                                <div
                                  key={`${item.productId}-${item.variant}`}
                                  style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "10px",
                                    background: "#fff",
                                    padding: "7px 10px",
                                    borderRadius: "6px",
                                    border: "1px solid #e5e7eb",
                                  }}
                                >
                                  <img
                                    src={item.image}
                                    alt={item.title}
                                    style={{ width: "36px", height: "36px", objectFit: "cover", borderRadius: "4px" }}
                                  />
                                  <div style={{ flex: 1 }}>
                                    <div style={{ fontWeight: 600, fontSize: "12.5px" }}>{item.title}</div>
                                    <div style={{ fontSize: "11px", color: "#64748b" }}>
                                      Variant: {item.variant} · Qty: {item.quantity}
                                    </div>
                                  </div>
                                  <strong>{formatBDT(item.price * item.quantity)}</strong>
                                </div>
                              ))}
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ==================== TAB 3: CUSTOMER MESSAGES INBOX ==================== */}
      {activeTab === "messages" && (
        <div className="panel-card">
          <h2>Customer Inquiries &amp; Support Inbox ({contactMessages.length})</h2>
          {contactMessages.length === 0 ? (
            <p style={{ color: "#64748b" }}>No customer messages yet.</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {contactMessages.map((msg) => (
                <div key={msg.id} className="account-order-row">
                  <div style={{ flex: 1, minWidth: "240px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
                      <strong>{msg.name}</strong>
                      <span style={{ fontSize: "12px", color: "#64748b" }}>{msg.phone}</span>
                      <span
                        className={`status-pill ${
                          msg.status === "New" ? "status-Pending" : "status-Delivered"
                        }`}
                      >
                        {msg.status}
                      </span>
                    </div>
                    <div style={{ fontSize: "13px", color: "#334155" }}>{msg.message}</div>
                  </div>
                  <div style={{ display: "flex", gap: "6px" }}>
                    <button
                      type="button"
                      className="btn-outline"
                      style={{ fontSize: "11.5px", padding: "5px 10px" }}
                      onClick={() => toggleMessageStatus(msg.id)}
                    >
                      {msg.status === "New" ? "Mark Resolved" : "Reopen"}
                    </button>
                    <button
                      type="button"
                      className="btn-danger-soft"
                      onClick={() => deleteContactMessage(msg.id)}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ==================== TAB 4: STORE SETTINGS & TOOLS ==================== */}
      {activeTab === "settings" && (
        <div className="account-two-col">
          <div className="panel-card">
            <h2>Live Gateways &amp; Security Status</h2>
            <div className="account-profile-details">
              <div>
                <span>Email OTP Gateway</span>
                <strong style={{ color: integrations?.emailLive ? "#0e7a40" : "#d97706" }}>
                  {integrations?.emailOtpProvider || "Sandbox Preview"}
                </strong>
              </div>
              <div>
                <span>Phone SMS OTP Gateway</span>
                <strong style={{ color: integrations?.smsLive ? "#0e7a40" : "#d97706" }}>
                  {integrations?.smsOtpProvider || "Sandbox Preview"}
                </strong>
              </div>
              <div>
                <span>SSLCommerz Payments</span>
                <strong style={{ color: integrations?.sslcommerzLive ? "#0e7a40" : "#d97706" }}>
                  {integrations?.sslcommerzLive ? "Live Credentials Active" : "Interactive Sandbox Mode"}
                </strong>
              </div>
              <div>
                <span>Active Storefront Coupons</span>
                <strong>{COUPONS.map((c) => c.code).join(", ")}</strong>
              </div>
            </div>
          </div>

          <div className="panel-card">
            <h2>Catalog Maintenance</h2>
            <p style={{ fontSize: "13px", color: "#64748b", marginTop: 0 }}>
              Need to restore the original 50 authentic Bangladeshi catalog products with real photography?
            </p>
            {confirmReset ? (
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                <button
                  type="button"
                  className="btn-danger-soft"
                  style={{ background: "#dc2626", color: "#fff", padding: "8px 14px" }}
                  onClick={() => {
                    resetDefaultProducts();
                    setConfirmReset(false);
                  }}
                >
                  Yes, Restore Default 50 Products
                </button>
                <button
                  type="button"
                  className="btn-outline"
                  onClick={() => setConfirmReset(false)}
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="btn-outline"
                onClick={() => setConfirmReset(true)}
              >
                <RotateCcw size={14} /> Reset Default 50-Product Catalog
              </button>
            )}
          </div>
        </div>
      )}

      {/* Full Add / Edit Product Studio Modal */}
      {editorModal && (
        <AdminProductModal
          mode={editorModal.mode}
          initialProduct={editorModal.product}
          onClose={() => setEditorModal(null)}
          onSave={handleSaveProduct}
        />
      )}
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <AdminAuthGate>
      {({ integrations }) => <AdminDashboardInner integrations={integrations} />}
    </AdminAuthGate>
  );
}
