"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  User,
  LogOut,
  Package,
  MapPin,
  Heart,
  Plus,
  Trash2,
  Printer,
  Ticket,
  ShieldCheck,
  Truck,
  Sparkles,
  CheckCircle2,
  Copy,
  Edit3,
  Award,
  CreditCard,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { COUPONS, formatBDT, OrderStatus } from "@/data/catalog";
import ProductCard from "@/components/ProductCard";
import AuthExperience from "@/components/AuthExperience";

type AccountTab = "overview" | "orders" | "addresses" | "wishlist" | "vouchers";

function AccountPortalInner() {
  const searchParams = useSearchParams();
  const initialMode = searchParams.get("mode") === "signup" ? "signup" : "login";
  const initialTabParam = searchParams.get("tab") as AccountTab | null;

  const {
    user,
    logoutUser,
    updateUserProfile,
    orders,
    cancelOrder,
    addresses,
    addAddress,
    deleteAddress,
    products,
    wishlist,
    showToast,
  } = useStore();

  const [tab, setTab] = useState<AccountTab>(
    initialTabParam && ["overview", "orders", "addresses", "wishlist", "vouchers"].includes(initialTabParam)
      ? initialTabParam
      : "overview"
  );
  const [orderFilter, setOrderFilter] = useState<"ALL" | OrderStatus>("ALL");

  // Profile Edit state
  const [editingProfile, setEditingProfile] = useState(false);
  const [editName, setEditName] = useState(user?.name || "");
  const [editEmail, setEditEmail] = useState(user?.email || "");
  const [editGender, setEditGender] = useState(user?.gender || "Prefer not to say");

  // Add Address form
  const [addrLabel, setAddrLabel] = useState("");
  const [addrName, setAddrName] = useState("");
  const [addrPhone, setAddrPhone] = useState("");
  const [addrText, setAddrText] = useState("");
  const [addrZone, setAddrZone] = useState<"inside-dhaka" | "sub-dhaka" | "outside-dhaka">("inside-dhaka");

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserProfile({
      name: editName.trim() || user?.name || "GigaMart Member",
      email: editEmail.trim() || user?.email || "",
      gender: editGender,
    });
    setEditingProfile(false);
  };

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addrLabel.trim() || !addrText.trim()) return;
    addAddress({
      label: addrLabel.trim(),
      fullName: addrName.trim() || user?.name || "Customer",
      phone: addrPhone.trim() || user?.phone || "",
      address: addrText.trim(),
      zone: addrZone,
    });
    setAddrLabel("");
    setAddrName("");
    setAddrPhone("");
    setAddrText("");
  };

  const handleCopyCoupon = (code: string) => {
    try {
      navigator.clipboard?.writeText(code);
    } catch {}
    showToast(`Voucher "${code}" copied! Apply at checkout.`);
  };

  // ==================== LOGGED IN: DARAZ-GRADE ACCOUNT CENTER ====================
  if (user) {
    const cleanPhoneDigits = (raw: string) => raw.replace(/\D/g, "").slice(-11);
    const userPhoneDigits = cleanPhoneDigits(user.phone || "");
    const userEmailLower = (user.email || "").trim().toLowerCase();

    const myOrders = orders.filter((o) => {
      const orderPhoneDigits = cleanPhoneDigits(o.phone || "");
      const orderEmailLower = (o.email || "").trim().toLowerCase();
      return (
        (userPhoneDigits.length >= 10 && orderPhoneDigits === userPhoneDigits) ||
        (Boolean(userEmailLower) && orderEmailLower === userEmailLower)
      );
    });

    const savedProducts = products.filter((p) => wishlist.includes(p.id));
    const filteredOrders =
      orderFilter === "ALL" ? myOrders : myOrders.filter((o) => o.status === orderFilter);
    const activeOrdersCount = myOrders.filter(
      (o) => o.status !== "Delivered" && o.status !== "Cancelled" && o.status !== "Returned"
    ).length;
    const totalSpent = myOrders
      .filter((o) => o.status !== "Cancelled" && o.status !== "Returned")
      .reduce((sum, o) => sum + o.total, 0);
    const initials = user.name
      .split(" ")
      .map((s) => s[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

    return (
      <div className="container account-portal-wrap">
        <div className="breadcrumb">
          <Link href="/">Home</Link> / <span>My Account</span>
        </div>

        <div className="account-grid">
          {/* Left Account Sidebar */}
          <aside className="account-sidebar">
            <div className="account-profile-mini">
              <div className="account-avatar">{initials}</div>
              <div style={{ minWidth: 0 }}>
                <div className="account-mini-hello">Hello,</div>
                <div className="account-mini-name">{user.name}</div>
                {user.verified && (
                  <span className="account-verified-badge">
                    <CheckCircle2 size={11} /> Verified Member
                  </span>
                )}
              </div>
            </div>

            <nav className="account-nav" aria-label="Account sections">
              <button
                type="button"
                className={`account-nav-item ${tab === "overview" ? "active" : ""}`}
                onClick={() => setTab("overview")}
              >
                <User size={16} />
                <span>Manage My Account</span>
              </button>
              <button
                type="button"
                className={`account-nav-item ${tab === "orders" ? "active" : ""}`}
                onClick={() => setTab("orders")}
              >
                <Package size={16} />
                <span>My Orders</span>
                <span className="account-nav-pill">{myOrders.length}</span>
              </button>
              <button
                type="button"
                className={`account-nav-item ${tab === "addresses" ? "active" : ""}`}
                onClick={() => setTab("addresses")}
              >
                <MapPin size={16} />
                <span>Address Book</span>
                <span className="account-nav-pill">{addresses.length}</span>
              </button>
              <button
                type="button"
                className={`account-nav-item ${tab === "wishlist" ? "active" : ""}`}
                onClick={() => setTab("wishlist")}
              >
                <Heart size={16} />
                <span>My Wishlist</span>
                <span className="account-nav-pill">{savedProducts.length}</span>
              </button>
              <button
                type="button"
                className={`account-nav-item ${tab === "vouchers" ? "active" : ""}`}
                onClick={() => setTab("vouchers")}
              >
                <Ticket size={16} />
                <span>Vouchers &amp; Deals</span>
                <span className="account-nav-pill green">{COUPONS.length}</span>
              </button>

              <div className="account-nav-sep" />

              <button
                type="button"
                className="account-nav-item logout"
                onClick={logoutUser}
              >
                <LogOut size={16} />
                <span>Sign Out</span>
              </button>
            </nav>
          </aside>

          {/* Right Main Content */}
          <div key={tab} className="account-content auth-pane-animate">
            {tab === "overview" && (
              <>
                <div className="account-kpi-strip">
                  <div className="account-kpi-box">
                    <span className="account-kpi-icon orange">
                      <Package size={18} />
                    </span>
                    <div>
                      <div className="account-kpi-val">{activeOrdersCount}</div>
                      <div className="account-kpi-lbl">Active Orders</div>
                    </div>
                  </div>
                  <div className="account-kpi-box">
                    <span className="account-kpi-icon green">
                      <Award size={18} />
                    </span>
                    <div>
                      <div className="account-kpi-val">{user.points ?? 200} pts</div>
                      <div className="account-kpi-lbl">GigaMart Rewards</div>
                    </div>
                  </div>
                  <div className="account-kpi-box">
                    <span className="account-kpi-icon blue">
                      <Heart size={18} />
                    </span>
                    <div>
                      <div className="account-kpi-val">{savedProducts.length}</div>
                      <div className="account-kpi-lbl">Wishlist Saved</div>
                    </div>
                  </div>
                  <div className="account-kpi-box">
                    <span className="account-kpi-icon purple">
                      <CreditCard size={18} />
                    </span>
                    <div>
                      <div className="account-kpi-val">{formatBDT(totalSpent)}</div>
                      <div className="account-kpi-lbl">Total Shopped</div>
                    </div>
                  </div>
                </div>

                <div className="account-two-col">
                  {/* Personal Profile Card */}
                  <div className="panel-card">
                    <div className="account-card-head">
                      <h2>Personal Profile</h2>
                      <button
                        type="button"
                        className="auth-inline-link"
                        onClick={() => {
                          setEditName(user.name);
                          setEditEmail(user.email);
                          setEditGender(user.gender || "Prefer not to say");
                          setEditingProfile((v) => !v);
                        }}
                      >
                        <Edit3 size={13} /> {editingProfile ? "Cancel" : "Edit"}
                      </button>
                    </div>

                    {editingProfile ? (
                      <form onSubmit={handleSaveProfile} className="auth-form">
                        <div className="form-group">
                          <label>Full Name</label>
                          <input
                            className="input-field"
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            required
                          />
                        </div>
                        <div className="form-group">
                          <label>Email Address</label>
                          <input
                            className="input-field"
                            type="email"
                            value={editEmail}
                            onChange={(e) => setEditEmail(e.target.value)}
                          />
                        </div>
                        <div className="form-group">
                          <label>Gender</label>
                          <select
                            className="input-field"
                            value={editGender}
                            onChange={(e) => setEditGender(e.target.value)}
                          >
                            <option>Female</option>
                            <option>Male</option>
                            <option>Prefer not to say</option>
                          </select>
                        </div>
                        <button type="submit" className="btn-green">
                          Save Profile Changes
                        </button>
                      </form>
                    ) : (
                      <div className="account-profile-details">
                        <div>
                          <span>Full Name</span>
                          <strong>{user.name}</strong>
                        </div>
                        <div>
                          <span>Mobile Number</span>
                          <strong>{user.phone}</strong>
                        </div>
                        <div>
                          <span>Email</span>
                          <strong>{user.email}</strong>
                        </div>
                        <div>
                          <span>Sign-in Method</span>
                          <strong style={{ textTransform: "capitalize" }}>
                            {user.provider || "Verified Account"}
                          </strong>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Default Shipping Address Card */}
                  <div className="panel-card">
                    <div className="account-card-head">
                      <h2>Default Delivery Address</h2>
                      <button
                        type="button"
                        className="auth-inline-link"
                        onClick={() => setTab("addresses")}
                      >
                        Manage
                      </button>
                    </div>
                    {addresses[0] ? (
                      <div className="account-default-addr">
                        <span className="account-addr-tag">{addresses[0].label}</span>
                        <div style={{ fontWeight: 700, marginTop: "6px" }}>
                          {addresses[0].fullName}
                        </div>
                        <div style={{ fontSize: "13px", color: "#4b5563", margin: "4px 0" }}>
                          {addresses[0].address}
                        </div>
                        <div style={{ fontSize: "12.5px", color: "#6b7280" }}>
                          Phone: {addresses[0].phone}
                        </div>
                      </div>
                    ) : (
                      <p style={{ color: "#6b7280", fontSize: "13px" }}>
                        No saved address yet. Add one for faster 1-click checkout.
                      </p>
                    )}
                  </div>
                </div>

                {/* Recent Orders Preview */}
                <div className="panel-card" style={{ marginTop: "16px" }}>
                  <div className="account-card-head">
                    <h2>Recent Orders</h2>
                    <button
                      type="button"
                      className="auth-inline-link"
                      onClick={() => setTab("orders")}
                    >
                      View All Orders →
                    </button>
                  </div>
                  {myOrders.length === 0 ? (
                    <div style={{ padding: "18px 8px", fontSize: "13px", color: "#6b7280" }}>
                      You haven&apos;t placed any orders yet.{" "}
                      <Link href="/" style={{ color: "#f85606", fontWeight: 700 }}>
                        Start shopping →
                      </Link>
                    </div>
                  ) : (
                    <div className="account-order-list">
                      {myOrders.slice(0, 3).map((o) => (
                        <div key={o.id} className="account-order-row">
                          <div className="account-order-thumbs">
                            {o.items.slice(0, 2).map((item) => (
                              <img
                                key={`${item.productId}-${item.variant}`}
                                src={item.image}
                                alt={item.title}
                              />
                            ))}
                          </div>
                          <div style={{ flex: 1, minWidth: "160px" }}>
                            <Link href={`/order-track?id=${o.id}`} style={{ fontWeight: 700, color: "#f85606" }}>
                              {o.id}
                            </Link>
                            <div style={{ fontSize: "12px", color: "#6b7280" }}>
                              {o.items.length} item(s) · {o.paymentMethod.toUpperCase()} ({o.paymentStatus})
                            </div>
                          </div>
                          <span className={`status-pill status-${o.status}`}>{o.status}</span>
                          <strong>{formatBDT(o.total)}</strong>
                          <Link href={`/invoice/${o.id}`} className="btn-outline" style={{ padding: "5px 9px", fontSize: "11.5px" }}>
                            <Printer size={12} /> Invoice
                          </Link>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}

            {tab === "orders" && (
              <div className="panel-card">
                <div className="account-card-head" style={{ flexWrap: "wrap", gap: "10px" }}>
                  <h2>My Orders ({filteredOrders.length})</h2>
                  <div className="daraz-jfy-tabs" style={{ margin: 0 }}>
                    {(["ALL", "Pending", "Confirmed", "Shipped", "Delivered", "Cancelled", "Returned"] as const).map(
                      (status) => (
                        <button
                          key={status}
                          type="button"
                          className={`daraz-jfy-tab ${orderFilter === status ? "active" : ""}`}
                          onClick={() => setOrderFilter(status)}
                        >
                          {status}
                        </button>
                      )
                    )}
                  </div>
                </div>

                {filteredOrders.length === 0 ? (
                  <div style={{ textAlign: "center", padding: "36px 12px", color: "#6b7280" }}>
                    No orders in this status.{" "}
                    <Link href="/category/all" style={{ color: "#f85606", fontWeight: 700 }}>
                      Continue Shopping →
                    </Link>
                  </div>
                ) : (
                  <div className="account-order-list">
                    {filteredOrders.map((o) => (
                      <div key={o.id} className="account-order-row">
                        <div className="account-order-thumbs">
                          {o.items.slice(0, 2).map((item) => (
                            <img
                              key={`${item.productId}-${item.variant}`}
                              src={item.image}
                              alt={item.title}
                            />
                          ))}
                        </div>
                        <div style={{ flex: 1, minWidth: "180px" }}>
                          <Link href={`/order-track?id=${o.id}`} style={{ fontWeight: 700, color: "#f85606" }}>
                            {o.id}
                          </Link>{" "}
                          <span style={{ fontSize: "11px", color: "#0e7a40", fontWeight: 700 }}>
                            ({o.paymentMethod.toUpperCase()} · {o.paymentStatus})
                          </span>
                          <div style={{ fontSize: "12px", color: "#6b7280", marginTop: "2px" }}>
                            {o.items.length} item(s) · {o.address}
                          </div>
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                          <span className={`status-pill status-${o.status}`}>{o.status}</span>
                          <strong>{formatBDT(o.total)}</strong>
                          <Link href={`/invoice/${o.id}`} className="btn-outline" style={{ padding: "4px 8px", fontSize: "11.5px" }}>
                            <Printer size={12} /> Invoice
                          </Link>
                          {(o.status === "Pending" || o.status === "Confirmed") && (
                            <button
                              type="button"
                              onClick={() => cancelOrder(o.id)}
                              className="btn-danger-soft"
                            >
                              Cancel
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === "addresses" && (
              <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                <div className="panel-card">
                  <h2>Saved Shipping Addresses</h2>
                  <div style={{ display: "grid", gap: "10px" }}>
                    {addresses.map((a) => (
                      <div key={a.id} className="account-order-row">
                        <div style={{ flex: 1 }}>
                          <span className="account-addr-tag">{a.label}</span>{" "}
                          <strong>{a.fullName}</strong> ({a.phone})
                          <div style={{ fontSize: "12.5px", color: "#4b5563", marginTop: "4px" }}>
                            {a.address}
                          </div>
                        </div>
                        <button
                          type="button"
                          className="btn-outline"
                          style={{ color: "#dc2626", borderColor: "#fecaca" }}
                          onClick={() => deleteAddress(a.id)}
                          aria-label={`Delete ${a.label}`}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <form onSubmit={handleAddAddress} className="panel-card">
                  <h2>
                    <Plus size={17} color="#0e7a40" /> Add New Address
                  </h2>
                  <div className="form-grid-2">
                    <div className="form-group">
                      <label>Label (e.g. Home / Office) *</label>
                      <input
                        className="input-field"
                        required
                        value={addrLabel}
                        onChange={(e) => setAddrLabel(e.target.value)}
                        placeholder="Office (Banani)"
                      />
                    </div>
                    <div className="form-group">
                      <label>Delivery Zone</label>
                      <select
                        className="input-field"
                        value={addrZone}
                        onChange={(e) =>
                          setAddrZone(e.target.value as "inside-dhaka" | "sub-dhaka" | "outside-dhaka")
                        }
                      >
                        <option value="inside-dhaka">Inside Dhaka (৳70)</option>
                        <option value="sub-dhaka">Sub-Dhaka (৳100)</option>
                        <option value="outside-dhaka">Outside Dhaka (৳130)</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Recipient Name</label>
                      <input
                        className="input-field"
                        value={addrName}
                        onChange={(e) => setAddrName(e.target.value)}
                        placeholder={user.name}
                      />
                    </div>
                    <div className="form-group">
                      <label>Phone</label>
                      <input
                        className="input-field"
                        value={addrPhone}
                        onChange={(e) => setAddrPhone(e.target.value)}
                        placeholder={user.phone}
                      />
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Full Address *</label>
                    <input
                      className="input-field"
                      required
                      value={addrText}
                      onChange={(e) => setAddrText(e.target.value)}
                      placeholder="House, Road, Area, District"
                    />
                  </div>
                  <button type="submit" className="btn-green">
                    Save Address
                  </button>
                </form>
              </div>
            )}

            {tab === "wishlist" && (
              <div className="panel-card">
                <h2>My Wishlist ({savedProducts.length})</h2>
                {savedProducts.length === 0 ? (
                  <p style={{ color: "#6b7280" }}>
                    No items in your wishlist yet. Tap the heart icon on any product to save it!
                  </p>
                ) : (
                  <div className="daraz-grid-4">
                    {savedProducts.map((p) => (
                      <ProductCard key={p.id} product={p} />
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === "vouchers" && (
              <div className="panel-card">
                <h2>Available GigaMart Vouchers</h2>
                <div className="voucher-grid">
                  {COUPONS.map((c) => (
                    <div key={c.code} className="voucher-ticket">
                      <div className="voucher-ticket-left">
                        <span className="voucher-ticket-badge">VERIFIED</span>
                        <div className="voucher-ticket-code">{c.code}</div>
                        <div className="voucher-ticket-desc">{c.label}</div>
                      </div>
                      <button
                        type="button"
                        className="voucher-copy-btn"
                        onClick={() => handleCopyCoupon(c.code)}
                      >
                        <Copy size={13} /> Copy
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ==================== LOGGED OUT: DARAZ / BEST E-COMMERCE SPLIT AUTH PAGE ====================
  return (
    <section className="auth-page-bg">
      <div className="container">
        <div className="auth-split-layout">
          {/* Left Visual Showcase Panel */}
          <div className="auth-visual-panel">
            <img
              src="/images/hero/hero-grocery.jpg"
              alt="GigaMart BD Fresh Shopping"
              className="auth-visual-photo"
            />
            <div className="auth-visual-scrim" />

            <div className="auth-visual-content">
              <div className="auth-visual-logo-wrap">
                <img
                  src="/images/gigamart-logo.png"
                  alt="GigaMart BD"
                  style={{ height: "54px", width: "auto" }}
                />
              </div>

              <span className="auth-visual-pill">
                <Sparkles size={13} /> Bangladesh&apos;s Trusted Online Mega Store
              </span>

              <h1 className="bn">
                স্মার্ট শপিং, খাঁটি পণ্য এবং দ্রুত ডেলিভারি — এখন এক অ্যাকাউন্টেই!
              </h1>
              <p>
                Sign in or create your free GigaMart BD account to unlock instant vouchers,
                real-time parcel tracking, 1-click checkout, and verified buyer protection.
              </p>

              <div className="auth-perks-grid">
                <div className="auth-perk-item">
                  <Truck size={18} />
                  <div>
                    <strong>64-District Express</strong>
                    <span>Same-day inside Dhaka</span>
                  </div>
                </div>
                <div className="auth-perk-item">
                  <ShieldCheck size={18} />
                  <div>
                    <strong>100% Authentic Mall</strong>
                    <span>Official BD Brand Warranty</span>
                  </div>
                </div>
                <div className="auth-perk-item">
                  <CreditCard size={18} />
                  <div>
                    <strong>Safe BD Payments</strong>
                    <span>bKash, Nagad, Rocket &amp; Cards</span>
                  </div>
                </div>
                <div className="auth-perk-item">
                  <Ticket size={18} />
                  <div>
                    <strong>Instant Welcome Gift</strong>
                    <span>Use GIGA10 &amp; WELCOME100</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Daraz-Style Auth Card */}
          <div className="auth-form-col">
            <AuthExperience key={initialMode} initialMode={initialMode} />
          </div>
        </div>
      </div>
    </section>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="container" style={{ padding: "48px 14px", textAlign: "center", color: "#6b7280" }}>
          Loading GigaMart Account Portal...
        </div>
      }
    >
      <AccountPortalInner />
    </Suspense>
  );
}
