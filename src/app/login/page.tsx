"use client";

import React, { useState } from "react";
import Link from "next/link";
import { User, LogOut, Package, MapPin, Heart, Plus, Trash2, Printer } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatBDT } from "@/data/catalog";
import ProductCard from "@/components/ProductCard";

export default function LoginPage() {
  const {
    user,
    loginUser,
    logoutUser,
    orders,
    cancelOrder,
    addresses,
    addAddress,
    deleteAddress,
    products,
    wishlist,
  } = useStore();

  const [mode, setMode] = useState<"login" | "register">("login");
  const [tab, setTab] = useState<"orders" | "addresses" | "wishlist">("orders");

  // Auth form
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");

  // Add Address form
  const [addrLabel, setAddrLabel] = useState("");
  const [addrName, setAddrName] = useState("");
  const [addrPhone, setAddrPhone] = useState("");
  const [addrText, setAddrText] = useState("");
  const [addrZone, setAddrZone] = useState<"inside-dhaka" | "sub-dhaka" | "outside-dhaka">("inside-dhaka");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loginUser({
      name: name.trim() || "GigaMart Member",
      phone: phone.trim() || "01711-223344",
      email: email.trim() || "member@gigamartbd.com",
    });
  };

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addrLabel.trim() || !addrText.trim()) return;
    addAddress({
      label: addrLabel.trim(),
      fullName: addrName.trim() || user?.name || "Customer",
      phone: addrPhone.trim() || user?.phone || "01711-000000",
      address: addrText.trim(),
      zone: addrZone,
    });
    setAddrLabel("");
    setAddrName("");
    setAddrPhone("");
    setAddrText("");
  };

  if (user) {
    const savedProducts = products.filter((p) => wishlist.includes(p.id));
    return (
      <div className="container" style={{ padding: "24px 14px 56px", maxWidth: "980px" }}>
        <div className="panel-card" style={{ marginBottom: "18px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <div style={{ width: "48px", height: "48px", borderRadius: "50%", background: "#fff2ed", color: "#f44e20", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <User size={24} />
            </div>
            <div>
              <h1 style={{ margin: 0, fontSize: "20px", fontWeight: 800 }}>{user.name}</h1>
              <div style={{ fontSize: "13px", color: "#6b7280" }}>
                {user.phone} · {user.email}
              </div>
            </div>
          </div>
          <button type="button" className="btn-outline" onClick={logoutUser}>
            <LogOut size={15} /> Sign Out
          </button>
        </div>

        {/* Account Navigation Tabs */}
        <div style={{ display: "flex", gap: "8px", marginBottom: "16px", flexWrap: "wrap" }}>
          <button type="button" className={tab === "orders" ? "btn-primary" : "btn-outline"} onClick={() => setTab("orders")}>
            <Package size={15} /> My Orders ({orders.length})
          </button>
          <button type="button" className={tab === "addresses" ? "btn-primary" : "btn-outline"} onClick={() => setTab("addresses")}>
            <MapPin size={15} /> Saved Addresses ({addresses.length})
          </button>
          <button type="button" className={tab === "wishlist" ? "btn-primary" : "btn-outline"} onClick={() => setTab("wishlist")}>
            <Heart size={15} /> Wishlist ({savedProducts.length})
          </button>
        </div>

        {tab === "orders" && (
          <div className="panel-card">
            <h2>My Orders</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {orders.map((o) => (
                <div
                  key={o.id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: "10px",
                    padding: "12px 14px",
                    border: "1px solid #e5e7eb",
                    borderRadius: "8px",
                  }}
                >
                  <div>
                    <Link href={`/order-track?id=${o.id}`} style={{ fontWeight: 700, color: "#f44e20" }}>
                      {o.id}
                    </Link>{" "}
                    <span style={{ fontSize: "11px", color: "#0e7a40", fontWeight: 700 }}>
                      ({o.paymentMethod.toUpperCase()} · {o.paymentStatus})
                    </span>
                    <div style={{ fontSize: "12px", color: "#6b7280" }}>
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
                        style={{
                          background: "#fef2f2",
                          color: "#dc2626",
                          border: "1px solid #fecaca",
                          borderRadius: "5px",
                          padding: "4px 8px",
                          fontSize: "11.5px",
                          fontWeight: 700,
                          cursor: "pointer",
                        }}
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "addresses" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <div className="panel-card">
              <h2>Saved Shipping Addresses</h2>
              <div style={{ display: "grid", gap: "10px" }}>
                {addresses.map((a) => (
                  <div
                    key={a.id}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: "12px",
                      padding: "12px",
                      border: "1px solid #e5e7eb",
                      borderRadius: "8px",
                    }}
                  >
                    <div>
                      <strong>{a.label}</strong> · {a.fullName} ({a.phone})
                      <div style={{ fontSize: "12.5px", color: "#4b5563" }}>{a.address}</div>
                    </div>
                    <button
                      type="button"
                      className="btn-outline"
                      style={{ color: "#dc2626", borderColor: "#fecaca" }}
                      onClick={() => deleteAddress(a.id)}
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
                  <input className="input-field" required value={addrLabel} onChange={(e) => setAddrLabel(e.target.value)} placeholder="Office (Banani)" />
                </div>
                <div className="form-group">
                  <label>Zone</label>
                  <select className="input-field" value={addrZone} onChange={(e) => setAddrZone(e.target.value as "inside-dhaka" | "sub-dhaka" | "outside-dhaka")}>
                    <option value="inside-dhaka">Inside Dhaka (৳70)</option>
                    <option value="sub-dhaka">Sub-Dhaka (৳100)</option>
                    <option value="outside-dhaka">Outside Dhaka (৳130)</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Recipient Name</label>
                  <input className="input-field" value={addrName} onChange={(e) => setAddrName(e.target.value)} placeholder={user.name} />
                </div>
                <div className="form-group">
                  <label>Phone</label>
                  <input className="input-field" value={addrPhone} onChange={(e) => setAddrPhone(e.target.value)} placeholder={user.phone} />
                </div>
              </div>
              <div className="form-group">
                <label>Full Address *</label>
                <input className="input-field" required value={addrText} onChange={(e) => setAddrText(e.target.value)} placeholder="House, Road, Area, District" />
              </div>
              <button type="submit" className="btn-green">Save Address</button>
            </form>
          </div>
        )}

        {tab === "wishlist" && (
          <div className="panel-card">
            <h2>Saved Wishlist Items</h2>
            {savedProducts.length === 0 ? (
              <p style={{ color: "#6b7280" }}>No items in your wishlist yet.</p>
            ) : (
              <div className="product-grid">
                {savedProducts.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: "32px 14px 64px", maxWidth: "460px" }}>
      <div className="panel-card">
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", marginBottom: "18px" }}>
          <button
            type="button"
            className={mode === "login" ? "btn-primary" : "btn-outline"}
            onClick={() => setMode("login")}
          >
            Sign In
          </button>
          <button
            type="button"
            className={mode === "register" ? "btn-primary" : "btn-outline"}
            onClick={() => setMode("register")}
          >
            Create Account
          </button>
        </div>

        <h1 className="bn" style={{ margin: "0 0 6px", fontSize: "20px", fontWeight: 800 }}>
          {mode === "login" ? "গিগামার্ট অ্যাকাউন্টে লগইন করুন" : "নতুন অ্যাকাউন্ট তৈরি করুন"}
        </h1>
        <p style={{ margin: "0 0 16px", fontSize: "13px", color: "#6b7280" }}>
          Manage orders, printable invoices, saved shipping addresses, and wishlist.
        </p>

        <form onSubmit={handleSubmit}>
          {mode === "register" && (
            <div className="form-group">
              <label htmlFor="acc-name">Full Name *</label>
              <input
                id="acc-name"
                type="text"
                required
                className="input-field"
                placeholder="e.g. Snigdha Rahman"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
          )}
          <div className="form-group">
            <label htmlFor="acc-phone">Mobile Number *</label>
            <input
              id="acc-phone"
              type="tel"
              required
              className="input-field"
              placeholder="01XXXXXXXXX"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label htmlFor="acc-email">Email Address</label>
            <input
              id="acc-email"
              type="email"
              className="input-field"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <button type="submit" className="btn-primary" style={{ width: "100%", padding: "11px" }}>
            {mode === "login" ? "Sign In to GigaMart BD" : "Create Free Account"}
          </button>
        </form>
      </div>
    </div>
  );
}
