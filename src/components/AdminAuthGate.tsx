"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ShieldAlert,
  ShieldCheck,
  Lock,
  Mail,
  Phone,
  Eye,
  EyeOff,
  Loader2,
  LogOut,
  Server,
  ExternalLink,
} from "lucide-react";

export interface AdminUser {
  email: string;
  name: string;
  phone: string;
  role: string;
}

export interface IntegrationStatus {
  emailOtpProvider: string;
  smsOtpProvider: string;
  emailLive: boolean;
  smsLive: boolean;
  sslcommerzLive: boolean;
}

interface AdminAuthGateProps {
  children: (ctx: {
    admin: AdminUser;
    integrations: IntegrationStatus | null;
    logoutAdmin: () => Promise<void>;
  }) => React.ReactNode;
}

export default function AdminAuthGate({ children }: AdminAuthGateProps) {
  const [checking, setChecking] = useState(true);
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [integrations, setIntegrations] = useState<IntegrationStatus | null>(null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const verifySession = () => {
      fetch("/api/admin/auth/session", { cache: "no-store" })
        .then((r) => r.json())
        .then((data) => {
          if (!active) return;
          setIntegrations(data.integrations || null);
          if (data.authenticated && data.admin) {
            setAdmin(data.admin);
          } else {
            setAdmin(null);
          }
        })
        .catch(() => {
          if (active) setAdmin(null);
        })
        .finally(() => {
          if (active) setChecking(false);
        });
    };

    verifySession();
    const onFocus = () => verifySession();
    window.addEventListener("focus", onFocus);
    return () => {
      active = false;
      window.removeEventListener("focus", onFocus);
    };
  }, []);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || "Invalid administrator email or password.");
      } else {
        setAdmin(data.admin);
        setIntegrations(data.integrations || null);
        setPassword("");
      }
    } catch {
      setError("Network error while verifying administrator credentials.");
    } finally {
      setBusy(false);
    }
  };

  const logoutAdmin = async () => {
    await fetch("/api/admin/auth/session", { method: "DELETE" });
    setAdmin(null);
    setPassword("");
  };

  if (checking) {
    return (
      <div className="admin-gate-bg admin-fullpage">
        <div className="admin-gate-card" style={{ textAlign: "center", padding: "48px 24px" }}>
          <Loader2 size={28} className="spin" color="#f85606" style={{ margin: "0 auto 12px" }} />
          <div style={{ color: "#cbd5e1", fontSize: "13.5px" }}>
            Checking GigaMart Administrator Session...
          </div>
        </div>
      </div>
    );
  }

  if (admin) {
    return (
      <div className="admin-portal-root">
        {/* Standalone Private Admin Top Header Bar */}
        <header className="admin-session-strip">
          <div className="container admin-session-strip-inner">
            <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
              <div
                style={{
                  background: "#ffffff",
                  padding: "4px 10px",
                  borderRadius: "6px",
                  display: "inline-flex",
                  alignItems: "center",
                }}
              >
                <img
                  src="/images/gigamart-logo.png"
                  alt="GigaMart BD Admin"
                  style={{ height: "32px", width: "auto" }}
                />
              </div>
              <span className="admin-role-badge">
                <ShieldCheck size={13} /> {admin.role}
              </span>
              <span style={{ fontSize: "12.5px", color: "#e2e8f0" }}>
                <strong>{admin.name}</strong> · {admin.email}
              </span>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
              {integrations && (
                <>
                  <span className={`gateway-pill ${integrations.emailLive ? "live" : "sandbox"}`}>
                    <Server size={11} /> Email OTP: {integrations.emailOtpProvider}
                  </span>
                  <span className={`gateway-pill ${integrations.smsLive ? "live" : "sandbox"}`}>
                    <Phone size={11} /> SMS OTP: {integrations.smsOtpProvider}
                  </span>
                </>
              )}
              <Link
                href="/"
                target="_blank"
                className="gateway-pill live"
                style={{ textDecoration: "none" }}
              >
                <ExternalLink size={11} /> View Storefront
              </Link>
              <button type="button" className="admin-logout-btn" onClick={logoutAdmin}>
                <LogOut size={13} /> Sign Out
              </button>
            </div>
          </div>
        </header>

        {children({ admin, integrations, logoutAdmin })}
      </div>
    );
  }

  // ==================== PRIVATE STANDALONE ADMIN LOGIN PAGE ====================
  return (
    <section className="admin-gate-bg admin-fullpage">
      <div className="container">
        <div className="admin-gate-card auth-pane-animate">
          <div className="admin-gate-brand">
            <div className="admin-logo-frame">
              <img
                src="/images/gigamart-logo.png"
                alt="GigaMart BD"
                style={{ height: "46px", width: "auto" }}
              />
            </div>
            <span className="admin-portal-tag">
              <ShieldAlert size={13} /> PRIVATE ADMINISTRATOR ACCESS ONLY
            </span>
            <h1>Admin Panel Login</h1>
            <p>
              Authorized store administrators only. Sign in with your registered administrator
              email address and password to manage GigaMart BD.
            </p>
          </div>

          {error && (
            <div className="auth-error-alert" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleAdminLogin} className="auth-form">
            <div className="admin-field">
              <label htmlFor="admin-email">Admin Email *</label>
              <div className="admin-input-wrap">
                <Mail size={16} className="admin-input-icon" />
                <input
                  id="admin-email"
                  type="email"
                  autoComplete="username"
                  required
                  placeholder="Enter specific admin email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="admin-field">
              <label htmlFor="admin-password">Admin Password *</label>
              <div className="admin-input-wrap">
                <Lock size={16} className="admin-input-icon" />
                <input
                  id="admin-password"
                  type={showPw ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  placeholder="Enter admin password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="auth-eye-btn"
                  style={{ color: "#94a3b8" }}
                  onClick={() => setShowPw((v) => !v)}
                  aria-label={showPw ? "Hide password" : "Show password"}
                >
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button type="submit" id="admin-login-submit-btn" className="auth-submit-btn signup" disabled={busy}>
              {busy ? (
                <>
                  <Loader2 size={16} className="spin" /> Authenticating...
                </>
              ) : (
                <>
                  <ShieldCheck size={16} /> SIGN IN TO ADMIN PANEL
                </>
              )}
            </button>
          </form>

          <div className="admin-gate-footer">
            <span>Protected by HttpOnly Signed Session · GigaMart BD Internal Control</span>
          </div>
        </div>
      </div>
    </section>
  );
}
