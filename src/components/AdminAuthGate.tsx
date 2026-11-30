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
  Send,
  MessageSquare,
  ArrowLeft,
  KeyRound,
  LogOut,
  Server,
} from "lucide-react";
import { OtpSixBoxInput } from "./AuthExperience";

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

  // Separate Admin Login State (2-Step: Credentials + 2FA OTP)
  const [step, setStep] = useState<"credentials" | "otp">("credentials");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [channel, setChannel] = useState<"email" | "phone">("email");

  // Admin 2FA OTP state
  const [otpToken, setOtpToken] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [demoOtp, setDemoOtp] = useState<string | null>(null);
  const [deliveryMode, setDeliveryMode] = useState<"live" | "sandbox">("sandbox");
  const [provider, setProvider] = useState("");
  const [maskedDest, setMaskedDest] = useState("");
  const [countdown, setCountdown] = useState(0);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/auth/session")
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;
        setIntegrations(data.integrations || null);
        if (data.authenticated && data.admin) {
          setAdmin(data.admin);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setChecking(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (countdown <= 0) return;
    const t = setInterval(() => {
      setCountdown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(t);
  }, [countdown]);

  const handleRequestAdminOtp = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await fetch("/api/admin/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, channel }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || "Administrator authentication failed.");
      } else {
        setOtpToken(data.otpToken);
        setDemoOtp(data.demoOtp || null);
        setDeliveryMode(data.deliveryMode || "sandbox");
        setProvider(data.provider || "");
        setMaskedDest(data.maskedDestination || "");
        setCountdown(data.resendAfter || 60);
        setOtpCode("");
        setStep("otp");
      }
    } catch {
      setError("Network error contacting Admin Security server.");
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyAdminOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await fetch("/api/admin/auth/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ otpToken, code: otpCode }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || "Invalid 2FA security code.");
      } else {
        setAdmin(data.admin);
        setIntegrations(data.integrations || null);
      }
    } catch {
      setError("Failed to verify Admin 2FA session.");
    } finally {
      setBusy(false);
    }
  };

  const logoutAdmin = async () => {
    await fetch("/api/admin/auth/session", { method: "DELETE" });
    setAdmin(null);
    setStep("credentials");
    setOtpCode("");
    setOtpToken("");
    setPassword("");
  };

  if (checking) {
    return (
      <div className="admin-gate-bg">
        <div className="admin-gate-card" style={{ textAlign: "center", padding: "48px 24px" }}>
          <Loader2 size={28} className="spin" color="#f85606" style={{ margin: "0 auto 12px" }} />
          <div style={{ color: "#cbd5e1", fontSize: "13.5px" }}>
            Verifying GigaMart Admin Security Session...
          </div>
        </div>
      </div>
    );
  }

  if (admin) {
    return (
      <>
        {/* Persistent Top Admin Security Bar */}
        <div className="admin-session-strip">
          <div className="container admin-session-strip-inner">
            <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
              <span className="admin-role-badge">
                <ShieldCheck size={13} /> {admin.role}
              </span>
              <span style={{ fontSize: "12.5px", color: "#e2e8f0" }}>
                Signed in as <strong>{admin.name}</strong> ({admin.email})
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
              <button type="button" className="admin-logout-btn" onClick={logoutAdmin}>
                <LogOut size={13} /> Admin Sign Out
              </button>
            </div>
          </div>
        </div>

        {children({ admin, integrations, logoutAdmin })}
      </>
    );
  }

  // ==================== SEPARATE ADMIN SECURITY LOGIN PORTAL ====================
  return (
    <section className="admin-gate-bg">
      <div className="container">
        <div className="admin-gate-card auth-pane-animate">
          <div className="admin-gate-brand">
            <div className="admin-logo-frame">
              <img
                src="/images/gigamart-logo.png"
                alt="GigaMart BD"
                style={{ height: "44px", width: "auto" }}
              />
            </div>
            <span className="admin-portal-tag">
              <ShieldAlert size={13} /> RESTRICTED ADMIN &amp; SELLER SECURITY PORTAL
            </span>
            <h1>Admin Control Center Sign In</h1>
            <p>
              Separate from customer accounts. Requires Administrator credentials plus a
              6-digit 2FA OTP delivered to the registered Admin Email or Admin Phone.
            </p>
          </div>

          {error && (
            <div className="auth-error-alert" role="alert">
              {error}
            </div>
          )}

          {step === "credentials" ? (
            <form onSubmit={handleRequestAdminOtp} className="auth-form">
              <div className="admin-field">
                <label htmlFor="admin-email">Administrator Email *</label>
                <div className="admin-input-wrap">
                  <Mail size={16} className="admin-input-icon" />
                  <input
                    id="admin-email"
                    type="email"
                    required
                    placeholder="admin@gigamartbd.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div className="admin-field">
                <label htmlFor="admin-password">Administrator Password *</label>
                <div className="admin-input-wrap">
                  <Lock size={16} className="admin-input-icon" />
                  <input
                    id="admin-password"
                    type={showPw ? "text" : "password"}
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

              <div className="admin-field">
                <label>Step 2 — Where should we send your Admin 2FA OTP?</label>
                <div className="admin-channel-grid">
                  <button
                    type="button"
                    className={`admin-channel-btn ${channel === "email" ? "active" : ""}`}
                    onClick={() => setChannel("email")}
                  >
                    <Mail size={15} />
                    <div>
                      <strong>Admin Email</strong>
                      <span>{integrations?.emailOtpProvider || "Email Inbox"}</span>
                    </div>
                  </button>
                  <button
                    type="button"
                    className={`admin-channel-btn ${channel === "phone" ? "active" : ""}`}
                    onClick={() => setChannel("phone")}
                  >
                    <Phone size={15} />
                    <div>
                      <strong>Admin Phone SMS</strong>
                      <span>{integrations?.smsOtpProvider || "BD SMS"}</span>
                    </div>
                  </button>
                </div>
              </div>

              <div className="admin-demo-bar">
                <span>Demo Admin:</span>
                <button
                  type="button"
                  onClick={() => {
                    setEmail("admin@gigamartbd.com");
                    setPassword("Admin@GigaMart2026");
                    setError(null);
                  }}
                >
                  Autofill admin@gigamartbd.com / Admin@GigaMart2026
                </button>
              </div>

              <button type="submit" className="auth-submit-btn signup" disabled={busy}>
                {busy ? (
                  <>
                    <Loader2 size={16} className="spin" /> Validating &amp; Sending 2FA OTP...
                  </>
                ) : (
                  <>
                    <KeyRound size={16} /> CONTINUE TO 2FA VERIFICATION
                  </>
                )}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyAdminOtp} className="auth-form auth-pane-animate">
              <button
                type="button"
                className="auth-back-link"
                style={{ color: "#fb923c" }}
                onClick={() => {
                  setStep("credentials");
                  setError(null);
                }}
              >
                <ArrowLeft size={14} /> Change Admin Credentials or Channel
              </button>

              {deliveryMode === "live" ? (
                <div className="auth-sms-preview live">
                  <Send size={14} />
                  <span>
                    Admin 2FA code sent to <strong>{maskedDest}</strong> via{" "}
                    <strong>{provider}</strong>.
                  </span>
                </div>
              ) : (
                <div className="auth-sms-preview">
                  <MessageSquare size={14} />
                  <div style={{ flex: 1 }}>
                    <div>
                      Admin 2FA Preview ({maskedDest}): <strong>{demoOtp}</strong>
                    </div>
                    <div style={{ fontSize: "10.5px", opacity: 0.85 }}>
                      Sandbox Preview · Configure SMTP/Resend or SMS env vars for live inbox/phone delivery
                    </div>
                  </div>
                  {demoOtp && (
                    <button type="button" onClick={() => setOtpCode(demoOtp)}>
                      Auto-fill
                    </button>
                  )}
                </div>
              )}

              <div className="admin-field">
                <label>Enter 6-Digit Admin 2FA Security Code</label>
                <OtpSixBoxInput value={otpCode} onChange={setOtpCode} disabled={busy} />
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "12px", color: "#94a3b8" }}>
                <span>Code valid for 5 minutes</span>
                <button
                  type="button"
                  disabled={busy || countdown > 0}
                  onClick={() => handleRequestAdminOtp()}
                  style={{
                    border: "none",
                    background: "transparent",
                    color: countdown > 0 ? "#64748b" : "#fb923c",
                    fontWeight: 700,
                    cursor: countdown > 0 ? "not-allowed" : "pointer",
                  }}
                >
                  {countdown > 0 ? `Resend in ${countdown}s` : "Resend 2FA Code"}
                </button>
              </div>

              <button type="submit" className="auth-submit-btn signup" disabled={busy}>
                {busy ? (
                  <>
                    <Loader2 size={16} className="spin" /> Unlocking Admin Dashboard...
                  </>
                ) : (
                  <>
                    <ShieldCheck size={16} /> VERIFY &amp; OPEN ADMIN DASHBOARD
                  </>
                )}
              </button>
            </form>
          )}

          <div className="admin-gate-footer">
            <span>Looking for Customer Login?</span>{" "}
            <Link href="/login">Go to Customer Account Login →</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
