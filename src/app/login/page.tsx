"use client";

import React, { useState } from "react";
import Link from "next/link";
import { User, LogOut, Package } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatBDT } from "@/data/catalog";

export default function LoginPage() {
  const { user, loginUser, logoutUser, orders } = useStore();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loginUser({
      name: name.trim() || "GigaMart Member",
      phone: phone.trim() || "01711-223344",
      email: email.trim() || "member@gigamartbd.com",
    });
  };

  if (user) {
    return (
      <div className="container" style={{ padding: "32px 16px 56px", maxWidth: "820px" }}>
        <div className="panel-card" style={{ marginBottom: "20px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            <div style={{ width: "54px", height: "54px", borderRadius: "50%", background: "#fff2ed", color: "#f44e20", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <User size={26} />
            </div>
            <div>
              <h1 style={{ margin: 0, fontSize: "21px", fontWeight: 800 }}>{user.name}</h1>
              <div style={{ fontSize: "13.5px", color: "#6b7280" }}>
                {user.phone} · {user.email}
              </div>
            </div>
          </div>
          <button type="button" className="btn-outline" onClick={logoutUser}>
            <LogOut size={16} /> Sign Out
          </button>
        </div>

        <div className="panel-card">
          <h2>
            <Package size={19} color="#0e7a40" /> Recent Orders
          </h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {orders.slice(0, 5).map((o) => (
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
                  </Link>
                  <div style={{ fontSize: "12.5px", color: "#6b7280" }}>
                    {o.items.length} item(s) · {o.address}
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <span className={`status-pill status-${o.status}`}>{o.status}</span>
                  <strong>{formatBDT(o.total)}</strong>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: "36px 16px 64px", maxWidth: "480px" }}>
      <div className="panel-card">
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", marginBottom: "20px" }}>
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

        <h1 className="bn" style={{ margin: "0 0 6px", fontSize: "22px", fontWeight: 800 }}>
          {mode === "login" ? "গিগামার্ট অ্যাকাউন্টে লগইন করুন" : "নতুন অ্যাকাউন্ট তৈরি করুন"}
        </h1>
        <p style={{ margin: "0 0 18px", fontSize: "13.5px", color: "#6b7280" }}>
          Access faster checkout, saved shipping details, and instant order tracking.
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

          <button type="submit" className="btn-primary" style={{ width: "100%", padding: "12px" }}>
            {mode === "login" ? "Sign In to GigaMart BD" : "Create Free Account"}
          </button>
        </form>
      </div>
    </div>
  );
}
