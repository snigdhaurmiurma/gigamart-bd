"use client";

import React, { useEffect, useState } from "react";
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
  Palette,
  Layers,
  X,
  Phone,
  Mail,
  MapPin,
  Truck,
  Check,
  Undo2,
  XCircle,
  Clock,
  User,
  Users,
  KeyRound,
  Database,
  RefreshCw,
  Share2,
  AlertTriangle,
  Upload,
  Download,
} from "lucide-react";
import {
  COUPONS,
  OrderStatus,
  Product,
  formatBDT,
  getCategoryImage,
} from "@/data/catalog";
import { useStore } from "@/context/StoreContext";
import AdminAuthGate, { IntegrationStatus } from "@/components/AdminAuthGate";
import AdminProductModal from "@/components/AdminProductModal";

async function compressCategoryPhoto(file: File, maxDim = 420): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.onload = () => {
      const img = new window.Image();
      img.onerror = () => resolve(String(reader.result || ""));
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(String(reader.result || ""));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.src = String(reader.result || "");
    };
    reader.readAsDataURL(file);
  });
}

const STATUS_OPTIONS: OrderStatus[] = [
  "Pending",
  "Confirmed",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
  "Returned",
];

type OrderSectionKey =
  | "new"
  | "confirmed"
  | "processing-shipped"
  | "delivered"
  | "cancelled"
  | "returned"
  | "all";

function AdminDashboardInner({
  integrations,
}: {
  integrations: IntegrationStatus | null;
}) {
  const {
    dbHealth,
    refreshFromServer,
    categories,
    addCategory,
    updateCategory,
    deleteCategory,
    addSubcategory,
    removeSubcategory,
    products,
    orders,
    customers,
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
    adminResetCustomerPassword,
    deleteCustomerAccount,
    showToast,
  } = useStore();

  const [refreshing, setRefreshing] = useState(false);

  // Pull live admin dataset (orders, customers, messages) without re-downloading full product images on every tick
  useEffect(() => {
    const initial = setTimeout(() => {
      void refreshFromServer({ scope: "session" });
    }, 0);
    const timer = setInterval(() => {
      if (typeof document !== "undefined" && document.hidden) return;
      void refreshFromServer({ scope: "session" });
    }, 60_000);
    return () => {
      clearTimeout(initial);
      clearInterval(timer);
    };
  }, [refreshFromServer]);

  const handleManualRefresh = async () => {
    setRefreshing(true);
    await refreshFromServer({ scope: "full" });
    setRefreshing(false);
  };

  const [activeTab, setActiveTab] = useState<
    "orders" | "customers" | "products" | "subcategories" | "messages" | "settings"
  >("orders");
  const [newSubcatBySlug, setNewSubcatBySlug] = useState<Record<string, string>>({});

  // New Category Creation Form State
  const [newCatName, setNewCatName] = useState("");
  const [newCatBnName, setNewCatBnName] = useState("");
  const [newCatSubs, setNewCatSubs] = useState("");
  const [newCatImage, setNewCatImage] = useState("");
  const [newCatColor, setNewCatColor] = useState("#f85606");
  const [creatingCat, setCreatingCat] = useState(false);
  const [catFormError, setCatFormError] = useState<string | null>(null);
  const [confirmDeleteCatSlug, setConfirmDeleteCatSlug] = useState<string | null>(null);

  // Product Manager Filters & Modal State
  const [prodSearch, setProdSearch] = useState("");
  const [prodCatFilter, setProdCatFilter] = useState("all");
  const [hotOnlyFilter, setHotOnlyFilter] = useState(false);
  const [editorModal, setEditorModal] = useState<{
    mode: "create" | "edit";
    product?: Product;
  } | null>(null);
  const [confirmDeleteProdId, setConfirmDeleteProdId] = useState<string | null>(null);

  // Order Manager Dedicated Sections & Search
  const [orderSearch, setOrderSearch] = useState("");
  const [orderSection, setOrderSection] = useState<OrderSectionKey>("all");

  // Customer Directory Search & Support Password Reset State
  const [customerSearch, setCustomerSearch] = useState("");
  const [resetPwCustomerPhone, setResetPwCustomerPhone] = useState<string | null>(null);
  const [tempPasswordInput, setTempPasswordInput] = useState("");
  const [resetPwError, setResetPwError] = useState<string | null>(null);
  const [confirmDeleteCustPhone, setConfirmDeleteCustPhone] = useState<string | null>(null);

  // Reset confirmation & Backup/Restore state
  const [confirmReset, setConfirmReset] = useState(false);
  const [backupBusy, setBackupBusy] = useState(false);
  const [backupStatus, setBackupStatus] = useState<string | null>(null);

  const handleExportBackup = () => {
    try {
      const payload = {
        version: 1,
        exportedAt: new Date().toISOString(),
        categories,
        products,
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const dateStr = new Date().toISOString().slice(0, 10);
      a.href = url;
      a.download = `gigamart-catalog-backup-${dateStr}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast(
        `Backup downloaded (${products.length} products, ${categories.length} categories).`
      );
    } catch {
      showToast("Failed to generate backup file.");
    }
  };

  const handleImportBackupFile = async (
    file: File,
    options?: { replaceAll?: boolean }
  ) => {
    setBackupBusy(true);
    setBackupStatus("Reading backup file...");
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as {
        categories?: typeof categories;
        products?: Product[];
      };
      const incomingCats = Array.isArray(parsed.categories) ? parsed.categories : [];
      const incomingProds = Array.isArray(parsed.products) ? parsed.products : [];

      if (incomingCats.length === 0 && incomingProds.length === 0) {
        setBackupStatus("No categories or products found in this JSON file.");
        showToast("Invalid backup file — no categories or products found.");
        setBackupBusy(false);
        return;
      }

      const replaceAll = Boolean(options?.replaceAll);
      let importedCats = 0;
      let importedProds = 0;

      // Step 1: Import categories (and clear first if replaceAll)
      if (incomingCats.length > 0 || replaceAll) {
        setBackupStatus(`Importing ${incomingCats.length} categories...`);
        const catRes = await fetch("/api/admin/backup", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            categories: incomingCats,
            clearFirst: replaceAll,
          }),
        });
        const catData = await catRes.json();
        if (!catRes.ok || !catData.ok) {
          throw new Error(catData.detail || catData.error || "Failed importing categories.");
        }
        importedCats += Number(catData.importedCategories || 0);
      }

      // Step 2: Import products in small safe batches of 5 (avoids Vercel 4.5MB body limit)
      const BATCH_SIZE = 5;
      for (let i = 0; i < incomingProds.length; i += BATCH_SIZE) {
        const batch = incomingProds.slice(i, i + BATCH_SIZE);
        setBackupStatus(
          `Importing products ${Math.min(i + batch.length, incomingProds.length)} / ${incomingProds.length}...`
        );
        const prodRes = await fetch("/api/admin/backup", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ products: batch }),
        });
        const prodData = await prodRes.json();
        if (!prodRes.ok || !prodData.ok) {
          throw new Error(prodData.detail || prodData.error || "Failed importing product batch.");
        }
        importedProds += Number(prodData.importedProducts || 0);
      }

      setBackupStatus("Refreshing storefront catalog...");
      await refreshFromServer({ scope: "full" });
      const doneMsg = `Imported ${importedProds} products & ${importedCats} categories into database!`;
      setBackupStatus(doneMsg);
      showToast(doneMsg);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to import backup.";
      setBackupStatus(`Import error: ${msg}`);
      showToast(`Backup import failed: ${msg}`);
    } finally {
      setBackupBusy(false);
    }
  };

  const totalRevenue = orders
    .filter((o) => o.status !== "Cancelled" && o.status !== "Returned")
    .reduce((sum, o) => sum + o.total, 0);
  const paidRevenue = orders
    .filter((o) => o.paymentStatus === "Paid")
    .reduce((sum, o) => sum + o.total, 0);
  const lowStockCount = products.filter((p) => p.stock <= 15).length;
  const unreadMsgCount = contactMessages.filter((m) => m.status === "New").length;

  // Dedicated Order Bucket Counts
  const newOrdersCount = orders.filter((o) => o.status === "Pending").length;
  const confirmedOrdersCount = orders.filter((o) => o.status === "Confirmed").length;
  const inTransitOrdersCount = orders.filter(
    (o) => o.status === "Processing" || o.status === "Shipped"
  ).length;
  const deliveredOrdersCount = orders.filter((o) => o.status === "Delivered").length;
  const cancelledOrdersCount = orders.filter((o) => o.status === "Cancelled").length;
  const returnedOrdersCount = orders.filter((o) => o.status === "Returned").length;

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
      o.phone.toLowerCase().includes(q) ||
      o.address.toLowerCase().includes(q) ||
      o.items.some((item) => item.title.toLowerCase().includes(q));

    if (!matchesSearch) return false;
    if (orderSection === "new") return o.status === "Pending";
    if (orderSection === "confirmed") return o.status === "Confirmed";
    if (orderSection === "processing-shipped")
      return o.status === "Processing" || o.status === "Shipped";
    if (orderSection === "delivered") return o.status === "Delivered";
    if (orderSection === "cancelled") return o.status === "Cancelled";
    if (orderSection === "returned") return o.status === "Returned";
    return true;
  });

  const handleSaveProduct = async (
    data: Omit<Product, "id">,
    existingId?: string
  ) => {
    if (existingId) {
      return updateProduct(existingId, data);
    }
    const res = await addProduct(data);
    if (res.ok) {
      setActiveTab("products");
    }
    return res;
  };

  return (
    <div className="container" style={{ padding: "22px 14px 64px" }}>
      {dbHealth?.isVercelEphemeral && (
        <div
          role="alert"
          style={{
            background: "#fef2f2",
            border: "1.5px solid #f87171",
            borderRadius: "10px",
            padding: "14px 16px",
            marginBottom: "16px",
            display: "flex",
            gap: "12px",
            alignItems: "flex-start",
            color: "#7f1d1d",
            fontSize: "13px",
            lineHeight: 1.5,
          }}
        >
          <AlertTriangle size={20} color="#dc2626" style={{ flexShrink: 0, marginTop: "2px" }} />
          <div>
            <strong style={{ fontSize: "13.5px", color: "#991b1b" }}>
              Action Required on Vercel: Connect a Free Cloud PostgreSQL Database so Products &amp; Links Work on Every Phone/Browser!
            </strong>
            <div style={{ marginTop: "4px" }}>
              Vercel serverless functions do not keep temporary files across devices. To make every added product, shared link, customer account &amp; order permanent worldwide:
              <strong> Vercel Dashboard → Your Project → Storage → Create Database → Neon (Postgres) → Connect Project → Redeploy</strong>.
              Once connected, this alert disappears and the badge turns green (<strong>PostgreSQL Cloud DB Live</strong>).
            </div>
          </div>
        </div>
      )}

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
          <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
            <h1 style={{ margin: 0, fontSize: "23px", fontWeight: 800 }}>
              GigaMart BD — Private Admin Control Center
            </h1>
            {dbHealth && (
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "5px",
                  fontSize: "11.5px",
                  fontWeight: 700,
                  padding: "3px 10px",
                  borderRadius: "999px",
                  background: dbHealth.engine === "postgresql" ? "#dcfce7" : "#eff6ff",
                  color: dbHealth.engine === "postgresql" ? "#166534" : "#1d4ed8",
                  border:
                    dbHealth.engine === "postgresql"
                      ? "1px solid #86efac"
                      : "1px solid #bfdbfe",
                }}
              >
                <Database size={12} />
                {dbHealth.engine === "postgresql"
                  ? "PostgreSQL Cloud DB Live"
                  : "Server DB Active"}
              </span>
            )}
          </div>
          <p style={{ margin: "2px 0 0", color: "#64748b", fontSize: "13px" }}>
            Manage New, Confirmed, Shipped, Delivered, Cancelled &amp; Returned orders, registered customers, and live catalog — synced directly with your database.
          </p>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
          <button
            type="button"
            className="btn-outline"
            style={{ padding: "9px 13px", fontSize: "13px" }}
            onClick={handleManualRefresh}
            disabled={refreshing}
          >
            <RefreshCw size={14} className={refreshing ? "spin" : ""} />{" "}
            {refreshing ? "Syncing..." : "Sync Live DB"}
          </button>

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
      </div>

      {/* Live Revenue, Customers & Inventory KPIs */}
      <div className="kpi-grid kpi-grid-5">
        <div className="kpi-card">
          <div className="kpi-label" style={{ display: "flex", alignItems: "center", gap: "5px" }}>
            <TrendingUp size={14} color="#0e7a40" /> Active Order Volume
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
        <button
          type="button"
          className="kpi-card kpi-card-clickable"
          onClick={() => {
            setActiveTab("orders");
            setOrderSection("new");
          }}
        >
          <div className="kpi-label" style={{ display: "flex", alignItems: "center", gap: "5px" }}>
            <ShoppingBag size={14} color="#f85606" /> New / Pending Orders
          </div>
          <div className="kpi-value" style={{ color: "#f85606" }}>
            {newOrdersCount}{" "}
            <span style={{ fontSize: "12.5px", color: "#64748b", fontWeight: 600 }}>
              / {orders.length} total
            </span>
          </div>
        </button>
        <button
          type="button"
          className="kpi-card kpi-card-clickable"
          onClick={() => setActiveTab("customers")}
        >
          <div className="kpi-label" style={{ display: "flex", alignItems: "center", gap: "5px" }}>
            <Users size={14} color="#7e22ce" /> Registered Customers
          </div>
          <div className="kpi-value" style={{ color: "#7e22ce" }}>
            {customers.length}{" "}
            <span style={{ fontSize: "12.5px", color: "#64748b", fontWeight: 600 }}>
              accounts
            </span>
          </div>
        </button>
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
          className={activeTab === "orders" ? "btn-primary" : "btn-outline"}
          onClick={() => setActiveTab("orders")}
        >
          <ShoppingBag size={15} /> Orders ({orders.length})
          {newOrdersCount > 0 && (
            <span
              style={{
                background: activeTab === "orders" ? "#ffffff" : "#f85606",
                color: activeTab === "orders" ? "#f85606" : "#ffffff",
                fontSize: "10.5px",
                fontWeight: 800,
                padding: "1px 6px",
                borderRadius: "999px",
              }}
            >
              {newOrdersCount} New
            </span>
          )}
        </button>
        <button
          type="button"
          className={activeTab === "customers" ? "btn-primary" : "btn-outline"}
          onClick={() => setActiveTab("customers")}
        >
          <Users size={15} /> Customers ({customers.length})
        </button>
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
          <Layers size={15} /> Categories &amp; Subcategories ({categories.length})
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

              <button
                type="button"
                className="btn-outline"
                onClick={handleExportBackup}
                disabled={backupBusy}
                title="Download all categories & products as a .json backup file"
              >
                <Download size={14} /> Export Backup
              </button>

              <label
                className="btn-outline"
                style={{
                  cursor: backupBusy ? "not-allowed" : "pointer",
                  opacity: backupBusy ? 0.65 : 1,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                }}
                title="Import & merge categories and products from a .json backup file"
              >
                <Upload size={14} /> {backupBusy ? "Importing..." : "Import Backup"}
                <input
                  type="file"
                  accept=".json,application/json"
                  disabled={backupBusy}
                  style={{ display: "none" }}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      void handleImportBackupFile(file, { replaceAll: false });
                    }
                    e.currentTarget.value = "";
                  }}
                />
              </label>
            </div>
          </div>

          {backupStatus && (
            <div
              style={{
                marginBottom: "12px",
                padding: "10px 14px",
                borderRadius: "8px",
                background: backupStatus.startsWith("Import error") ? "#fef2f2" : "#ecfdf5",
                border: backupStatus.startsWith("Import error")
                  ? "1px solid #fecaca"
                  : "1px solid #a7f3d0",
                color: backupStatus.startsWith("Import error") ? "#b91c1c" : "#065f46",
                fontSize: "12.5px",
                fontWeight: 600,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "10px",
              }}
            >
              <span>{backupStatus}</span>
              {!backupBusy && (
                <button
                  type="button"
                  onClick={() => setBackupStatus(null)}
                  style={{
                    background: "none",
                    border: "none",
                    color: "inherit",
                    cursor: "pointer",
                    fontWeight: 700,
                  }}
                >
                  <X size={14} />
                </button>
              )}
            </div>
          )}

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
                        <button
                          type="button"
                          className="btn-outline"
                          style={{ padding: "5px 7px", fontSize: "11.5px" }}
                          title="Copy shareable product link"
                          onClick={async () => {
                            const url = `${window.location.origin}/product/${encodeURIComponent(prod.slug)}`;
                            try {
                              await navigator.clipboard.writeText(url);
                              showToast(`Share link copied for "${prod.title}"!`);
                            } catch {
                              showToast(url);
                            }
                          }}
                        >
                          <Share2 size={12} />
                        </button>
                        <Link
                          href={`/product/${encodeURIComponent(prod.slug)}`}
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

      {/* ==================== TAB: CATEGORIES & SUBCATEGORIES MANAGER ==================== */}
      {activeTab === "subcategories" && (
        <div className="panel-card">
          <div style={{ marginBottom: "16px" }}>
            <h2 style={{ margin: "0 0 4px" }}>
              Categories &amp; Subcategories Manager ({categories.length} Categories)
            </h2>
            <p style={{ margin: 0, fontSize: "12.5px", color: "#64748b" }}>
              Create brand-new categories with custom pictures, update category photos, or manage subcategories. All changes save to your live database and appear immediately across the Homepage, Filter Sidebar &amp; Product Editor.
            </p>
          </div>

          {/* ADD NEW CATEGORY FORM */}
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setCatFormError(null);
              if (!newCatName.trim()) {
                setCatFormError("Please enter a Category Name (English).");
                return;
              }
              setCreatingCat(true);
              const parsedSubs = newCatSubs
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean);
              const res = await addCategory({
                name: newCatName.trim(),
                bnName: newCatBnName.trim() || undefined,
                accentColor: newCatColor,
                image: newCatImage.trim() || undefined,
                subcategories: parsedSubs.length > 0 ? parsedSubs : undefined,
              });
              setCreatingCat(false);
              if (!res.ok) {
                setCatFormError(res.error || "Unable to create category.");
                return;
              }
              setNewCatName("");
              setNewCatBnName("");
              setNewCatSubs("");
              setNewCatImage("");
              setNewCatColor("#f85606");
            }}
            style={{
              background: "linear-gradient(135deg, #fff8f3 0%, #f4fbf7 100%)",
              border: "1.5px solid #fed7aa",
              borderRadius: "12px",
              padding: "16px",
              marginBottom: "20px",
              display: "flex",
              flexDirection: "column",
              gap: "12px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "8px" }}>
              <strong style={{ fontSize: "15px", color: "#0f172a", display: "inline-flex", alignItems: "center", gap: "7px" }}>
                <Plus size={17} color="#f85606" /> Add New Category
              </strong>
              <span style={{ fontSize: "11.5px", color: "#64748b" }}>
                Instantly appears in Homepage Categories, Filter Sidebar &amp; Add Product dropdown
              </span>
            </div>

            {catFormError && (
              <div style={{ fontSize: "12.5px", color: "#dc2626", fontWeight: 600 }}>
                {catFormError}
              </div>
            )}

            <div className="form-grid-2">
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label htmlFor="new-cat-name">Category Name (English) *</label>
                <input
                  id="new-cat-name"
                  type="text"
                  required
                  className="input-field"
                  placeholder="e.g. Kitchen & Dining, Watches & Jewelry"
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label htmlFor="new-cat-bn">Category Name (Bangla — Optional)</label>
                <input
                  id="new-cat-bn"
                  type="text"
                  className="input-field bn"
                  placeholder="যেমন: কিচেন ও ডাইনিং"
                  value={newCatBnName}
                  onChange={(e) => setNewCatBnName(e.target.value)}
                />
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label htmlFor="new-cat-subs">Initial Subcategories (Comma-separated, Optional)</label>
                <input
                  id="new-cat-subs"
                  type="text"
                  className="input-field"
                  placeholder="e.g. Thermo Flasks, Water Bottles, Coffee Mugs"
                  value={newCatSubs}
                  onChange={(e) => setNewCatSubs(e.target.value)}
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label htmlFor="new-cat-img">Category Picture (Upload or Image URL)</label>
                <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                  <input
                    id="new-cat-img"
                    type="text"
                    className="input-field"
                    style={{ flex: 1 }}
                    placeholder="Paste image URL or upload →"
                    value={newCatImage}
                    onChange={(e) => setNewCatImage(e.target.value)}
                  />
                  <label
                    className="btn-outline"
                    style={{ padding: "8px 11px", fontSize: "12px", cursor: "pointer", whiteSpace: "nowrap" }}
                  >
                    <Upload size={13} /> Upload
                    <input
                      type="file"
                      accept="image/*"
                      style={{ display: "none" }}
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        try {
                          const dataUrl = await compressCategoryPhoto(file);
                          setNewCatImage(dataUrl);
                        } catch {
                          setCatFormError("Could not read image file.");
                        }
                        e.target.value = "";
                      }}
                    />
                  </label>
                </div>
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "12px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
                <label style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "12.5px", fontWeight: 600, color: "#334155" }}>
                  Accent Color:
                  <input
                    type="color"
                    value={newCatColor}
                    onChange={(e) => setNewCatColor(e.target.value)}
                    style={{ width: "30px", height: "26px", border: "1px solid #cbd5e1", borderRadius: "5px", cursor: "pointer" }}
                  />
                </label>
                {newCatImage && (
                  <div style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
                    <img
                      src={newCatImage}
                      alt="New category preview"
                      style={{ width: "38px", height: "38px", objectFit: "cover", borderRadius: "6px", border: "1px solid #cbd5e1" }}
                    />
                    <button
                      type="button"
                      className="btn-outline"
                      style={{ padding: "3px 8px", fontSize: "11px" }}
                      onClick={() => setNewCatImage("")}
                    >
                      Clear Photo
                    </button>
                  </div>
                )}
              </div>

              <button
                type="submit"
                id="admin-create-category-btn"
                className="btn-green"
                style={{ padding: "10px 20px", fontSize: "13.5px" }}
                disabled={creatingCat}
              >
                <Plus size={15} /> {creatingCat ? "Creating Category..." : "Create Category"}
              </button>
            </div>
          </form>

          {/* EXISTING CATEGORIES & SUBCATEGORIES GRID */}
          <div className="admin-subcat-grid">
            {categories.map((cat) => {
              const catProdCount = products.filter((p) => p.categorySlug === cat.slug).length;
              const inputVal = newSubcatBySlug[cat.slug] || "";
              const sampleProd = products.find((p) => p.categorySlug === cat.slug);
              const thumbSrc = cat.image || getCategoryImage(cat.slug, sampleProd?.image);

              return (
                <div key={cat.slug} className="admin-subcat-card">
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "10px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "10px", minWidth: 0 }}>
                      <img
                        src={thumbSrc}
                        alt={cat.name}
                        style={{
                          width: "48px",
                          height: "48px",
                          borderRadius: "8px",
                          objectFit: "cover",
                          border: "1px solid #e2e8f0",
                          flexShrink: 0,
                          background: "#ffffff",
                        }}
                      />
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 700, fontSize: "14px", color: "#0f172a" }}>
                          {cat.name}
                        </div>
                        <div className="bn" style={{ fontSize: "11.5px", color: "#64748b" }}>
                          {cat.bnName}
                        </div>
                      </div>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: "5px", flexShrink: 0 }}>
                      <span className="status-pill status-Confirmed">
                        {catProdCount} products
                      </span>

                      <label
                        className="btn-outline"
                        title="Change category picture"
                        style={{ padding: "4px 7px", fontSize: "11px", cursor: "pointer" }}
                      >
                        <Upload size={11} /> Photo
                        <input
                          type="file"
                          accept="image/*"
                          style={{ display: "none" }}
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            try {
                              const dataUrl = await compressCategoryPhoto(file);
                              await updateCategory(cat.slug, { image: dataUrl });
                            } catch {}
                            e.target.value = "";
                          }}
                        />
                      </label>

                      {confirmDeleteCatSlug === cat.slug ? (
                        <>
                          <button
                            type="button"
                            className="btn-danger-soft"
                            style={{ background: "#dc2626", color: "#fff", padding: "4px 8px", fontSize: "11px" }}
                            onClick={async () => {
                              await deleteCategory(cat.slug);
                              setConfirmDeleteCatSlug(null);
                            }}
                          >
                            Confirm?
                          </button>
                          <button
                            type="button"
                            className="btn-outline"
                            style={{ padding: "4px 7px", fontSize: "11px" }}
                            onClick={() => setConfirmDeleteCatSlug(null)}
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          className="btn-danger-soft"
                          title={`Delete ${cat.name}`}
                          onClick={() => setConfirmDeleteCatSlug(cat.slug)}
                        >
                          <Trash2 size={12} />
                        </button>
                      )}
                    </div>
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
                      void addSubcategory(cat.slug, inputVal);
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
      {activeTab === "orders" && (() => {
        const orderSections: {
          key: OrderSectionKey;
          label: string;
          heading: string;
          count: number;
          accent: string;
          icon: React.ReactNode;
        }[] = [
          {
            key: "new",
            label: "New Orders",
            heading: "New Orders (Pending Confirmation)",
            count: newOrdersCount,
            accent: "#f85606",
            icon: <Clock size={16} color="#f85606" />,
          },
          {
            key: "confirmed",
            label: "Confirmed Orders",
            heading: "Confirmed Orders (Ready to Pack)",
            count: confirmedOrdersCount,
            accent: "#2563eb",
            icon: <CheckCircle2 size={16} color="#2563eb" />,
          },
          {
            key: "processing-shipped",
            label: "Processing / Shipped",
            heading: "Processing & Shipped Orders",
            count: inTransitOrdersCount,
            accent: "#4f46e5",
            icon: <Truck size={16} color="#4f46e5" />,
          },
          {
            key: "delivered",
            label: "Delivered Orders",
            heading: "Delivered Orders",
            count: deliveredOrdersCount,
            accent: "#0e7a40",
            icon: <Check size={16} color="#0e7a40" />,
          },
          {
            key: "cancelled",
            label: "Cancelled Orders",
            heading: "Cancelled Orders",
            count: cancelledOrdersCount,
            accent: "#dc2626",
            icon: <XCircle size={16} color="#dc2626" />,
          },
          {
            key: "returned",
            label: "Returned Orders",
            heading: "Returned Orders",
            count: returnedOrdersCount,
            accent: "#7e22ce",
            icon: <Undo2 size={16} color="#7e22ce" />,
          },
          {
            key: "all",
            label: "All Orders",
            heading: "All Orders",
            count: orders.length,
            accent: "#334155",
            icon: <ShoppingBag size={16} color="#334155" />,
          },
        ];

        const activeSectionMeta =
          orderSections.find((s) => s.key === orderSection) || orderSections[0];

        const formatZone = (zone: "inside-dhaka" | "sub-dhaka" | "outside-dhaka") => {
          if (zone === "inside-dhaka") return "Inside Dhaka";
          if (zone === "sub-dhaka") return "Sub-Dhaka (Gazipur / Savar / Narayanganj)";
          return "Outside Dhaka (Nationwide)";
        };

        const toWhatsAppDigits = (rawPhone: string) => {
          const digits = rawPhone.replace(/\D/g, "");
          if (digits.startsWith("01") && digits.length === 11) return `88${digits}`;
          return digits;
        };

        return (
          <div className="panel-card">
            {/* 7 Dedicated Order Status Sections */}
            <div className="admin-order-sections-bar" role="tablist" aria-label="Order Status Sections">
              {orderSections.map((sec) => {
                const isActive = orderSection === sec.key;
                return (
                  <button
                    key={sec.key}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`admin-order-sec-btn ${isActive ? "active" : ""}`}
                    style={
                      isActive
                        ? { borderColor: sec.accent }
                        : undefined
                    }
                    onClick={() => setOrderSection(sec.key)}
                  >
                    <div className="admin-order-sec-top">
                      {sec.icon}
                      <span
                        className="admin-order-sec-count"
                        style={{ color: sec.accent }}
                      >
                        {sec.count}
                      </span>
                    </div>
                    <span className="admin-order-sec-label">{sec.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Active Section Header + Search */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "10px",
                marginBottom: "16px",
                paddingBottom: "12px",
                borderBottom: "1px solid #e2e8f0",
              }}
            >
              <div>
                <h2 style={{ margin: 0, display: "flex", alignItems: "center", gap: "8px", fontSize: "17px" }}>
                  {activeSectionMeta.icon}
                  <span>{activeSectionMeta.heading}</span>
                  <span
                    style={{
                      fontSize: "12px",
                      fontWeight: 700,
                      background: "#f1f5f9",
                      color: activeSectionMeta.accent,
                      padding: "2px 9px",
                      borderRadius: "999px",
                    }}
                  >
                    {filteredOrders.length} {filteredOrders.length === 1 ? "order" : "orders"}
                  </span>
                </h2>
                <p style={{ margin: "3px 0 0", fontSize: "12.5px", color: "#64748b" }}>
                  Full customer contact, shipping address, payment verification &amp; ordered products are always visible below.
                </p>
              </div>

              <div style={{ position: "relative", minWidth: "260px", flex: "0 1 340px" }}>
                <Search
                  size={15}
                  color="#64748b"
                  style={{ position: "absolute", left: "10px", top: "50%", transform: "translateY(-50%)" }}
                />
                <input
                  type="text"
                  className="input-field"
                  style={{ paddingLeft: "32px", width: "100%" }}
                  placeholder="Search Order ID, Customer, Phone, Address, Product..."
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                />
              </div>
            </div>

            {/* Full-Detail Order Cards */}
            {filteredOrders.length === 0 ? (
              <div
                style={{
                  textAlign: "center",
                  padding: "38px 18px",
                  background: "#f8fafc",
                  borderRadius: "10px",
                  border: "1px dashed #cbd5e1",
                  color: "#64748b",
                }}
              >
                <ShoppingBag size={30} color="#94a3b8" style={{ marginBottom: "8px" }} />
                <div style={{ fontWeight: 700, color: "#334155", marginBottom: "4px" }}>
                  No orders in {activeSectionMeta.label}
                  {orderSearch.trim() ? ` matching "${orderSearch.trim()}"` : ""}
                </div>
                <div style={{ fontSize: "12.5px" }}>
                  Switch to another order section above or clear your search filter.
                </div>
              </div>
            ) : (
              <div className="admin-order-cards-stack">
                {filteredOrders.map((order) => {
                  const totalUnits = order.items.reduce((sum, it) => sum + it.quantity, 0);
                  const waDigits = toWhatsAppDigits(order.phone);
                  const payBg =
                    order.paymentStatus === "Paid"
                      ? "#dcfce7"
                      : order.paymentStatus === "Refunded"
                      ? "#f3e8ff"
                      : "#fef3c7";
                  const payColor =
                    order.paymentStatus === "Paid"
                      ? "#166534"
                      : order.paymentStatus === "Refunded"
                      ? "#6b21a8"
                      : "#92400e";

                  return (
                    <article key={order.id} className="admin-order-full-card">
                      {/* Card Header: Order ID, Timestamp, Status, Payment & Grand Total */}
                      <div className="admin-order-card-head">
                        <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                          <span
                            style={{
                              fontWeight: 800,
                              fontSize: "14.5px",
                              color: "#f85606",
                              letterSpacing: "0.02em",
                            }}
                          >
                            {order.id}
                          </span>
                          <span className={`status-pill status-${order.status}`}>
                            {order.status}
                          </span>
                          <span
                            style={{
                              fontSize: "12px",
                              color: "#64748b",
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "4px",
                            }}
                          >
                            <Clock size={12} />
                            {new Date(order.createdAt).toLocaleString()}
                          </span>
                        </div>

                        <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                          <div style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                            <strong style={{ textTransform: "uppercase", fontSize: "12px", color: "#334155" }}>
                              {order.paymentMethod}
                            </strong>
                            <span
                              style={{
                                fontSize: "10.5px",
                                fontWeight: 700,
                                padding: "2px 8px",
                                borderRadius: "999px",
                                background: payBg,
                                color: payColor,
                              }}
                            >
                              {order.paymentStatus}
                            </span>
                            {order.trxId && (
                              <span
                                style={{
                                  fontSize: "11px",
                                  fontWeight: 700,
                                  color: "#0e7a40",
                                  background: "#ecfdf5",
                                  border: "1px solid #a7f3d0",
                                  padding: "1px 7px",
                                  borderRadius: "6px",
                                }}
                              >
                                TrxID: {order.trxId}
                              </span>
                            )}
                          </div>

                          <div
                            style={{
                              fontWeight: 800,
                              fontSize: "16px",
                              color: "#0f172a",
                              paddingLeft: "6px",
                              borderLeft: "1px solid #cbd5e1",
                            }}
                          >
                            {formatBDT(order.total)}
                          </div>
                        </div>
                      </div>

                      {/* Card Body: Left = Full Customer Details & Address | Right = Ordered Products */}
                      <div className="admin-order-card-body">
                        {/* Customer & Shipping Box */}
                        <div className="admin-order-customer-box">
                          <div className="admin-order-box-title">
                            <User size={14} color="#f85606" /> Customer &amp; Delivery Details
                          </div>

                          <div style={{ fontWeight: 700, fontSize: "14.5px", color: "#0f172a" }}>
                            {order.customerName}
                          </div>

                          <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                            <span style={{ display: "inline-flex", alignItems: "center", gap: "5px", fontWeight: 600, color: "#1e293b" }}>
                              <Phone size={13} color="#0e7a40" /> {order.phone}
                            </span>
                            <a
                              href={`tel:${order.phone}`}
                              style={{
                                fontSize: "11px",
                                fontWeight: 700,
                                color: "#0e7a40",
                                background: "#ecfdf5",
                                border: "1px solid #bbf7d0",
                                padding: "2px 8px",
                                borderRadius: "999px",
                                textDecoration: "none",
                              }}
                            >
                              Call
                            </a>
                            <a
                              href={`https://wa.me/${waDigits}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              style={{
                                fontSize: "11px",
                                fontWeight: 700,
                                color: "#15803d",
                                background: "#f0fdf4",
                                border: "1px solid #86efac",
                                padding: "2px 8px",
                                borderRadius: "999px",
                                textDecoration: "none",
                              }}
                            >
                              WhatsApp
                            </a>
                          </div>

                          {order.email && (
                            <div style={{ display: "flex", alignItems: "center", gap: "6px", color: "#475569", fontSize: "12.5px" }}>
                              <Mail size={13} color="#64748b" />
                              <span>{order.email}</span>
                            </div>
                          )}

                          <div
                            style={{
                              display: "flex",
                              alignItems: "flex-start",
                              gap: "6px",
                              background: "#ffffff",
                              border: "1px solid #e2e8f0",
                              borderRadius: "7px",
                              padding: "8px 10px",
                              marginTop: "2px",
                            }}
                          >
                            <MapPin size={14} color="#f85606" style={{ flexShrink: 0, marginTop: "2px" }} />
                            <div>
                              <div style={{ fontWeight: 600, color: "#0f172a", lineHeight: 1.45 }}>
                                {order.address}
                              </div>
                              <div style={{ fontSize: "11.5px", color: "#64748b", marginTop: "3px" }}>
                                Zone: <strong>{formatZone(order.deliveryZone)}</strong> · Delivery Fee:{" "}
                                <strong>{formatBDT(order.deliveryCharge)}</strong>
                              </div>
                            </div>
                          </div>

                          {order.couponCode && (
                            <div style={{ fontSize: "12px", color: "#0e7a40", fontWeight: 600 }}>
                              Coupon Applied: <strong>{order.couponCode}</strong> (-{formatBDT(order.discountAmount)})
                            </div>
                          )}
                        </div>

                        {/* Ordered Products Box */}
                        <div className="admin-order-items-box">
                          <div className="admin-order-box-title">
                            <Package size={14} color="#2563eb" /> Ordered Products ({order.items.length}{" "}
                            {order.items.length === 1 ? "item" : "items"} · {totalUnits} pcs)
                          </div>

                          {order.items.map((item) => (
                            <div
                              key={`${order.id}-${item.productId}-${item.variant}`}
                              className="admin-order-item-row"
                            >
                              <img src={item.image} alt={item.title} />
                              <div style={{ flex: 1, minWidth: 0 }}>
                                <div style={{ fontWeight: 700, fontSize: "13px", color: "#0f172a", lineHeight: 1.3 }}>
                                  {item.title}
                                </div>
                                {item.bnTitle && (
                                  <div style={{ fontSize: "11.5px", color: "#64748b" }}>
                                    {item.bnTitle}
                                  </div>
                                )}
                                <div
                                  style={{
                                    fontSize: "11.5px",
                                    color: "#475569",
                                    marginTop: "3px",
                                    display: "flex",
                                    flexWrap: "wrap",
                                    gap: "8px",
                                  }}
                                >
                                  <span>
                                    Brand: <strong>{item.brand || "No Brand"}</strong>
                                  </span>
                                  <span>
                                    Variant: <strong>{item.variant}</strong>
                                  </span>
                                  <span>
                                    {formatBDT(item.price)} × <strong>{item.quantity}</strong>
                                  </span>
                                </div>
                              </div>
                              <div style={{ fontWeight: 800, fontSize: "13.5px", color: "#0f172a", whiteSpace: "nowrap" }}>
                                {formatBDT(item.price * item.quantity)}
                              </div>
                            </div>
                          ))}

                          <div className="admin-order-totals-mini">
                            <span>
                              Subtotal: <strong>{formatBDT(order.subtotal)}</strong>
                            </span>
                            {order.discountAmount > 0 && (
                              <span style={{ color: "#0e7a40" }}>
                                Discount: <strong>-{formatBDT(order.discountAmount)}</strong>
                              </span>
                            )}
                            <span>
                              Delivery: <strong>{formatBDT(order.deliveryCharge)}</strong>
                            </span>
                            <span style={{ color: "#f85606", fontWeight: 800 }}>
                              Grand Total: {formatBDT(order.total)}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Card Footer: 1-Click Workflow Buttons + Status Dropdown + Invoice/Track/Delete */}
                      <div className="admin-order-card-foot">
                        <div style={{ display: "flex", alignItems: "center", gap: "7px", flexWrap: "wrap" }}>
                          {order.status === "Pending" && (
                            <>
                              <button
                                type="button"
                                className="admin-quick-btn confirm"
                                onClick={() => updateOrderStatus(order.id, "Confirmed")}
                              >
                                <Check size={14} /> Confirm Order
                              </button>
                              <button
                                type="button"
                                className="admin-quick-btn cancel"
                                onClick={() => updateOrderStatus(order.id, "Cancelled")}
                              >
                                <XCircle size={14} /> Cancel Order
                              </button>
                            </>
                          )}

                          {order.status === "Confirmed" && (
                            <>
                              <button
                                type="button"
                                className="admin-quick-btn reopen"
                                onClick={() => updateOrderStatus(order.id, "Processing")}
                              >
                                <Package size={14} /> Mark Processing
                              </button>
                              <button
                                type="button"
                                className="admin-quick-btn ship"
                                onClick={() => updateOrderStatus(order.id, "Shipped")}
                              >
                                <Truck size={14} /> Mark Shipped
                              </button>
                              <button
                                type="button"
                                className="admin-quick-btn cancel"
                                onClick={() => updateOrderStatus(order.id, "Cancelled")}
                              >
                                <XCircle size={14} /> Cancel
                              </button>
                            </>
                          )}

                          {(order.status === "Processing" || order.status === "Shipped") && (
                            <>
                              {order.status === "Processing" && (
                                <button
                                  type="button"
                                  className="admin-quick-btn ship"
                                  onClick={() => updateOrderStatus(order.id, "Shipped")}
                                >
                                  <Truck size={14} /> Mark Shipped
                                </button>
                              )}
                              <button
                                type="button"
                                className="admin-quick-btn deliver"
                                onClick={() => updateOrderStatus(order.id, "Delivered")}
                              >
                                <CheckCircle2 size={14} /> Mark Delivered
                              </button>
                              <button
                                type="button"
                                className="admin-quick-btn return"
                                onClick={() => updateOrderStatus(order.id, "Returned")}
                              >
                                <Undo2 size={14} /> Mark Returned
                              </button>
                              <button
                                type="button"
                                className="admin-quick-btn cancel"
                                onClick={() => updateOrderStatus(order.id, "Cancelled")}
                              >
                                <XCircle size={14} /> Cancel
                              </button>
                            </>
                          )}

                          {order.status === "Delivered" && (
                            <button
                              type="button"
                              className="admin-quick-btn return"
                              onClick={() => updateOrderStatus(order.id, "Returned")}
                            >
                              <Undo2 size={14} /> Mark Returned
                            </button>
                          )}

                          {(order.status === "Cancelled" || order.status === "Returned") && (
                            <button
                              type="button"
                              className="admin-quick-btn reopen"
                              onClick={() => updateOrderStatus(order.id, "Pending")}
                            >
                              <RotateCcw size={14} /> Reopen as New
                            </button>
                          )}
                        </div>

                        <div style={{ display: "flex", alignItems: "center", gap: "7px", flexWrap: "wrap" }}>
                          <select
                            aria-label={`Change status for ${order.id}`}
                            className="input-field"
                            style={{ padding: "5px 9px", fontSize: "12px", width: "auto", minWidth: "125px" }}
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

                          <Link
                            href={`/invoice/${encodeURIComponent(order.id)}`}
                            target="_blank"
                            className="btn-outline"
                            style={{ padding: "6px 10px", fontSize: "12px" }}
                          >
                            <Printer size={13} /> Print Invoice
                          </Link>

                          <Link
                            href={`/order-track?id=${encodeURIComponent(order.id)}`}
                            target="_blank"
                            className="btn-outline"
                            style={{ padding: "6px 10px", fontSize: "12px" }}
                          >
                            <ExternalLink size={13} /> Track
                          </Link>

                          <button
                            type="button"
                            className="btn-danger-soft"
                            title="Delete order"
                            onClick={() => deleteOrder(order.id)}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        );
      })()}

      {/* ==================== TAB 2.5: REGISTERED CUSTOMERS DIRECTORY ==================== */}
      {activeTab === "customers" && (() => {
        const cleanDigits = (raw: string) => raw.replace(/\D/g, "").slice(-11);
        const toWaDigits = (raw: string) => {
          const d = raw.replace(/\D/g, "");
          if (d.startsWith("01") && d.length === 11) return `88${d}`;
          return d;
        };

        const q = customerSearch.trim().toLowerCase();
        const filteredCustomers = customers.filter((c) => {
          if (!q) return true;
          return (
            c.name.toLowerCase().includes(q) ||
            c.phone.toLowerCase().includes(q) ||
            c.email.toLowerCase().includes(q)
          );
        });

        const verifiedCount = customers.filter((c) => c.verified).length;
        const customersWithOrders = customers.filter((c) => {
          const cPhone = cleanDigits(c.phone);
          const cEmail = c.email.toLowerCase();
          return orders.some(
            (o) =>
              (cPhone && cleanDigits(o.phone) === cPhone) ||
              (o.email && o.email.toLowerCase() === cEmail)
          );
        }).length;

        return (
          <div className="panel-card">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "12px",
                marginBottom: "16px",
              }}
            >
              <div>
                <h2 style={{ margin: 0, display: "flex", alignItems: "center", gap: "8px" }}>
                  <Users size={19} color="#7e22ce" />
                  <span>Registered Customer Accounts ({customers.length})</span>
                </h2>
                <p style={{ margin: "3px 0 0", fontSize: "12.5px", color: "#64748b" }}>
                  Track every customer who opened an account, inspect their order history, and assist with password recovery if needed.
                </p>
              </div>

              <div style={{ position: "relative", minWidth: "240px", flex: "0 1 320px" }}>
                <Search
                  size={15}
                  color="#64748b"
                  style={{ position: "absolute", left: "10px", top: "50%", transform: "translateY(-50%)" }}
                />
                <input
                  type="text"
                  className="input-field"
                  style={{ paddingLeft: "32px", width: "100%" }}
                  placeholder="Search customer name, phone, email..."
                  value={customerSearch}
                  onChange={(e) => setCustomerSearch(e.target.value)}
                />
              </div>
            </div>

            {/* Customer Summary Strip */}
            <div className="admin-cust-stats-row">
              <div className="admin-cust-stat-box">
                <span className="admin-cust-stat-label">Total Accounts Opened</span>
                <strong className="admin-cust-stat-val" style={{ color: "#7e22ce" }}>
                  {customers.length}
                </strong>
              </div>
              <div className="admin-cust-stat-box">
                <span className="admin-cust-stat-label">OTP / Verified Accounts</span>
                <strong className="admin-cust-stat-val" style={{ color: "#0e7a40" }}>
                  {verifiedCount}
                </strong>
              </div>
              <div className="admin-cust-stat-box">
                <span className="admin-cust-stat-label">Customers With Orders</span>
                <strong className="admin-cust-stat-val" style={{ color: "#f85606" }}>
                  {customersWithOrders}
                </strong>
              </div>
              <div className="admin-cust-stat-box">
                <span className="admin-cust-stat-label">Self-Service Password Reset</span>
                <strong className="admin-cust-stat-val" style={{ color: "#2563eb", fontSize: "14px" }}>
                  Phone &amp; Email OTP Active
                </strong>
              </div>
            </div>

            {filteredCustomers.length === 0 ? (
              <div
                style={{
                  textAlign: "center",
                  padding: "36px 18px",
                  background: "#f8fafc",
                  borderRadius: "10px",
                  border: "1px dashed #cbd5e1",
                  color: "#64748b",
                }}
              >
                <Users size={30} color="#94a3b8" style={{ marginBottom: "8px" }} />
                <div style={{ fontWeight: 700, color: "#334155" }}>
                  No customer accounts found{customerSearch.trim() ? ` matching "${customerSearch.trim()}"` : ""}
                </div>
              </div>
            ) : (
              <div className="admin-customer-cards-list">
                {filteredCustomers.map((cust) => {
                  const custPhoneKey = cleanDigits(cust.phone);
                  const custOrders = orders.filter(
                    (o) =>
                      (custPhoneKey && cleanDigits(o.phone) === custPhoneKey) ||
                      (o.email && o.email.toLowerCase() === cust.email.toLowerCase())
                  );
                  const custSpent = custOrders
                    .filter((o) => o.status !== "Cancelled" && o.status !== "Returned")
                    .reduce((s, o) => s + o.total, 0);
                  const isResetOpen = resetPwCustomerPhone === cust.phone;
                  const isDeleteOpen = confirmDeleteCustPhone === cust.phone;

                  return (
                    <div key={`${cust.phone}-${cust.email}`} className="admin-customer-card">
                      <div className="admin-customer-card-main">
                        <div className="admin-customer-avatar">
                          {cust.name.trim().charAt(0).toUpperCase() || "U"}
                        </div>

                        <div style={{ flex: 1, minWidth: "220px" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                            <strong style={{ fontSize: "15px", color: "#0f172a" }}>{cust.name}</strong>
                            {cust.verified && (
                              <span className="status-pill status-Delivered" style={{ fontSize: "10.5px" }}>
                                Verified
                              </span>
                            )}
                            <span
                              style={{
                                fontSize: "10.5px",
                                fontWeight: 700,
                                textTransform: "uppercase",
                                padding: "2px 8px",
                                borderRadius: "999px",
                                background: "#f1f5f9",
                                color: "#475569",
                              }}
                            >
                              {cust.provider || "password"}
                            </span>
                          </div>

                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "12px",
                              flexWrap: "wrap",
                              marginTop: "6px",
                              fontSize: "12.5px",
                              color: "#334155",
                            }}
                          >
                            <span style={{ display: "inline-flex", alignItems: "center", gap: "5px", fontWeight: 600 }}>
                              <Phone size={13} color="#0e7a40" /> {cust.phone}
                            </span>
                            <a
                              href={`tel:${cust.phone}`}
                              style={{
                                fontSize: "11px",
                                fontWeight: 700,
                                color: "#0e7a40",
                                background: "#ecfdf5",
                                border: "1px solid #bbf7d0",
                                padding: "1px 8px",
                                borderRadius: "999px",
                                textDecoration: "none",
                              }}
                            >
                              Call
                            </a>
                            <a
                              href={`https://wa.me/${toWaDigits(cust.phone)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              style={{
                                fontSize: "11px",
                                fontWeight: 700,
                                color: "#15803d",
                                background: "#f0fdf4",
                                border: "1px solid #86efac",
                                padding: "1px 8px",
                                borderRadius: "999px",
                                textDecoration: "none",
                              }}
                            >
                              WhatsApp
                            </a>
                            <span style={{ display: "inline-flex", alignItems: "center", gap: "5px", color: "#475569" }}>
                              <Mail size={13} color="#64748b" /> {cust.email}
                            </span>
                          </div>

                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "14px",
                              flexWrap: "wrap",
                              marginTop: "6px",
                              fontSize: "12px",
                              color: "#64748b",
                            }}
                          >
                            <span>
                              Joined:{" "}
                              <strong>
                                {cust.joinedAt
                                  ? new Date(cust.joinedAt).toLocaleDateString()
                                  : "Recently"}
                              </strong>
                            </span>
                            <span>
                              Orders: <strong style={{ color: "#0f172a" }}>{custOrders.length}</strong>
                            </span>
                            <span>
                              Total Spent:{" "}
                              <strong style={{ color: "#0e7a40" }}>{formatBDT(custSpent)}</strong>
                            </span>
                            <span>
                              Reward Points: <strong>{cust.points ?? 0} pts</strong>
                            </span>
                          </div>
                        </div>

                        {/* Customer Support & Management Actions */}
                        <div style={{ display: "flex", alignItems: "center", gap: "7px", flexWrap: "wrap" }}>
                          <button
                            type="button"
                            className="btn-outline"
                            style={{ padding: "6px 10px", fontSize: "12px" }}
                            onClick={() => {
                              setOrderSection("all");
                              setOrderSearch(cust.phone);
                              setActiveTab("orders");
                            }}
                          >
                            <ShoppingBag size={13} /> View Orders ({custOrders.length})
                          </button>

                          <button
                            type="button"
                            className="btn-outline"
                            style={{ padding: "6px 10px", fontSize: "12px", borderColor: "#f85606", color: "#f85606" }}
                            onClick={() => {
                              setResetPwCustomerPhone(isResetOpen ? null : cust.phone);
                              setTempPasswordInput("");
                              setResetPwError(null);
                            }}
                          >
                            <KeyRound size={13} /> Reset Password
                          </button>

                          {!isDeleteOpen ? (
                            <button
                              type="button"
                              className="btn-danger-soft"
                              title="Remove customer account"
                              onClick={() => setConfirmDeleteCustPhone(cust.phone)}
                            >
                              <Trash2 size={13} />
                            </button>
                          ) : (
                            <div style={{ display: "inline-flex", gap: "4px", alignItems: "center" }}>
                              <button
                                type="button"
                                className="admin-quick-btn cancel"
                                style={{ padding: "5px 9px", fontSize: "11.5px" }}
                                onClick={() => {
                                  deleteCustomerAccount(cust.phone);
                                  setConfirmDeleteCustPhone(null);
                                }}
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                className="btn-outline"
                                style={{ padding: "5px 8px", fontSize: "11.5px" }}
                                onClick={() => setConfirmDeleteCustPhone(null)}
                              >
                                Cancel
                              </button>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Inline Admin-Assisted Password Reset Box */}
                      {isResetOpen && (
                        <form
                          className="admin-cust-reset-box"
                          onSubmit={async (e) => {
                            e.preventDefault();
                            const res = await adminResetCustomerPassword(cust.phone, tempPasswordInput);
                            if (!res.ok) {
                              setResetPwError(res.error || "Unable to reset password.");
                              return;
                            }
                            setResetPwError(null);
                            setTempPasswordInput("");
                            setResetPwCustomerPhone(null);
                          }}
                        >
                          <div style={{ fontSize: "12.5px", fontWeight: 700, color: "#0f172a" }}>
                            Support Password Reset for {cust.name} ({cust.phone})
                          </div>
                          <div style={{ fontSize: "11.5px", color: "#64748b" }}>
                            Customers can normally self-reset via &quot;Forgot Password&quot; (SMS/Email OTP). Use this if a customer lost access to their phone/email and contacted you.
                          </div>
                          {resetPwError && (
                            <div style={{ fontSize: "12px", color: "#dc2626", fontWeight: 600 }}>
                              {resetPwError}
                            </div>
                          )}
                          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
                            <input
                              type="text"
                              className="input-field"
                              style={{ maxWidth: "240px" }}
                              placeholder="Enter new temporary password (min 6 chars)"
                              value={tempPasswordInput}
                              onChange={(e) => setTempPasswordInput(e.target.value)}
                              minLength={6}
                              required
                            />
                            <button type="submit" className="btn-green" style={{ padding: "8px 14px", fontSize: "12.5px" }}>
                              Save New Password
                            </button>
                            <button
                              type="button"
                              className="btn-outline"
                              style={{ padding: "8px 12px", fontSize: "12.5px" }}
                              onClick={() => {
                                setResetPwCustomerPhone(null);
                                setResetPwError(null);
                              }}
                            >
                              Cancel
                            </button>
                          </div>
                        </form>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })()}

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
            <h2>Live Database, Gateways &amp; Security Status</h2>
            <div className="account-profile-details">
              <div>
                <span>Database Engine</span>
                <strong
                  style={{
                    color: dbHealth?.engine === "postgresql" ? "#0e7a40" : "#1d4ed8",
                  }}
                >
                  {dbHealth?.engine === "postgresql"
                    ? "PostgreSQL Cloud Database (Live)"
                    : "Server File DB (Add DATABASE_URL for Cloud PostgreSQL)"}
                </strong>
              </div>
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

            {dbHealth?.engine !== "postgresql" && (
              <div
                style={{
                  marginTop: "14px",
                  padding: "12px 14px",
                  borderRadius: "8px",
                  background: "#f0f9ff",
                  border: "1px solid #bae6fd",
                  fontSize: "12.5px",
                  color: "#0c4a6e",
                  lineHeight: 1.55,
                }}
              >
                <strong>Enable Permanent Cloud PostgreSQL on Vercel (30 Seconds):</strong>
                <br />
                1. Open your project in <strong>Vercel Dashboard → Storage → Create Database</strong>.
                <br />
                2. Pick <strong>Neon (Postgres)</strong> or <strong>Supabase</strong> (Free Tier) and click <strong>Connect to Project</strong>.
                <br />
                3. Click <strong>Redeploy</strong> — GigaMart BD automatically creates all 7 PostgreSQL tables and seeds your 50 products with zero manual SQL!
              </div>
            )}
          </div>

          <div className="panel-card">
            <h2>Catalog Backup &amp; Restore (.json)</h2>
            <p style={{ fontSize: "13px", color: "#64748b", marginTop: 0 }}>
              Save a complete local backup of all your categories and products (including photos) to your computer, or import a backup file into any connected PostgreSQL database in 1 click.
            </p>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "14px" }}>
              <button
                type="button"
                className="btn-primary"
                onClick={handleExportBackup}
                disabled={backupBusy}
              >
                <Download size={14} /> Download Full Backup ({products.length} Products)
              </button>

              <label
                className="btn-outline"
                style={{
                  cursor: backupBusy ? "not-allowed" : "pointer",
                  opacity: backupBusy ? 0.65 : 1,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                }}
              >
                <Upload size={14} /> {backupBusy ? "Importing..." : "Import & Merge Backup"}
                <input
                  type="file"
                  accept=".json,application/json"
                  disabled={backupBusy}
                  style={{ display: "none" }}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      void handleImportBackupFile(file, { replaceAll: false });
                    }
                    e.currentTarget.value = "";
                  }}
                />
              </label>

              <label
                className="btn-outline"
                style={{
                  cursor: backupBusy ? "not-allowed" : "pointer",
                  opacity: backupBusy ? 0.65 : 1,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  borderColor: "#fca5a5",
                  color: "#b91c1c",
                }}
              >
                <Upload size={14} /> Replace All From Backup
                <input
                  type="file"
                  accept=".json,application/json"
                  disabled={backupBusy}
                  style={{ display: "none" }}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      void handleImportBackupFile(file, { replaceAll: true });
                    }
                    e.currentTarget.value = "";
                  }}
                />
              </label>
            </div>

            {backupStatus && (
              <div
                style={{
                  marginBottom: "14px",
                  padding: "10px 12px",
                  borderRadius: "8px",
                  background: backupStatus.startsWith("Import error") ? "#fef2f2" : "#ecfdf5",
                  border: backupStatus.startsWith("Import error")
                    ? "1px solid #fecaca"
                    : "1px solid #a7f3d0",
                  color: backupStatus.startsWith("Import error") ? "#b91c1c" : "#065f46",
                  fontSize: "12.5px",
                  fontWeight: 600,
                }}
              >
                {backupStatus}
              </div>
            )}

            <hr style={{ border: "none", borderTop: "1px solid #e5e7eb", margin: "16px 0" }} />

            <h3 style={{ margin: "0 0 6px", fontSize: "15px" }}>Reset Default Catalog</h3>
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
