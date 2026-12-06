"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Eye,
  EyeOff,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  ArrowLeft,
  Loader2,
  User,
  MessageSquare,
  Send,
  KeyRound,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";

interface AuthExperienceProps {
  initialMode?: "login" | "signup";
  compact?: boolean;
  onSuccess?: () => void;
}

type OtpChannel = "phone" | "email";

function getPasswordStrength(pw: string): { label: string; score: number; color: string } {
  if (!pw) return { label: "", score: 0, color: "#e5e7eb" };
  let score = 0;
  if (pw.length >= 6) score += 1;
  if (pw.length >= 8) score += 1;
  if (/[A-Z]/.test(pw) || /\d/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw)) score += 1;

  if (score <= 1) return { label: "Weak", score: 25, color: "#ef4444" };
  if (score === 2) return { label: "Fair", score: 55, color: "#f59e0b" };
  if (score === 3) return { label: "Good", score: 80, color: "#10b981" };
  return { label: "Strong", score: 100, color: "#0e7a40" };
}

export function OtpSixBoxInput({
  value,
  onChange,
  disabled,
}: {
  value: string;
  onChange: (next: string) => void;
  disabled?: boolean;
}) {
  const inputsRef = useRef<Array<HTMLInputElement | null>>([]);
  const digits = Array.from({ length: 6 }, (_, i) => value[i] || "");

  const handleDigitChange = (idx: number, raw: string) => {
    const cleaned = raw.replace(/\D/g, "");
    if (!cleaned) {
      const next = digits.map((d, i) => (i === idx ? "" : d)).join("");
      onChange(next);
      return;
    }
    if (cleaned.length > 1) {
      const pasted = cleaned.slice(0, 6);
      onChange(pasted);
      const focusIdx = Math.min(5, pasted.length - 1);
      inputsRef.current[focusIdx]?.focus();
      return;
    }
    const nextDigits = [...digits];
    nextDigits[idx] = cleaned[0];
    onChange(nextDigits.join(""));
    if (idx < 5) {
      inputsRef.current[idx + 1]?.focus();
    }
  };

  const handleKeyDown = (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !digits[idx] && idx > 0) {
      inputsRef.current[idx - 1]?.focus();
    }
  };

  return (
    <div className="otp-grid" aria-label="6-digit verification code">
      {digits.map((digit, idx) => (
        <input
          key={idx}
          ref={(el) => {
            inputsRef.current[idx] = el;
          }}
          type="text"
          inputMode="numeric"
          maxLength={6}
          disabled={disabled}
          value={digit}
          onChange={(e) => handleDigitChange(idx, e.target.value)}
          onKeyDown={(e) => handleKeyDown(idx, e)}
          className={`otp-box ${digit ? "filled" : ""}`}
          aria-label={`Digit ${idx + 1}`}
        />
      ))}
    </div>
  );
}

export default function AuthExperience({
  initialMode = "login",
  compact = false,
  onSuccess,
}: AuthExperienceProps) {
  const {
    loginUser,
    registerAccount,
    authenticateWithPassword,
    authenticateWithOtp,
    checkAccountExists,
    resetAccountPassword,
    showToast,
  } = useStore();

  const [mode, setMode] = useState<"login" | "signup" | "forgot">(initialMode);
  const [loginMethod, setLoginMethod] = useState<"password" | "otp">("password");
  const [otpChannel, setOtpChannel] = useState<OtpChannel>("phone");

  // Shared UI states
  const [error, setError] = useState<string | null>(null);
  const [resetSuccessBanner, setResetSuccessBanner] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [socialBusy, setSocialBusy] = useState<"google" | "facebook" | null>(null);

  // Login (Password)
  const [identifier, setIdentifier] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginPw, setShowLoginPw] = useState(false);

  // OTP state (works for both Phone SMS and Email Inbox)
  const [otpPhone, setOtpPhone] = useState("");
  const [otpEmail, setOtpEmail] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [otpToken, setOtpToken] = useState("");
  const [demoOtp, setDemoOtp] = useState<string | null>(null);
  const [deliveryMode, setDeliveryMode] = useState<"live" | "sandbox">("sandbox");
  const [deliveryProvider, setDeliveryProvider] = useState("");
  const [maskedDest, setMaskedDest] = useState("");
  const [otpCountdown, setOtpCountdown] = useState(0);
  const [destVerified, setDestVerified] = useState(false);

  // Sign Up fields
  const [signupName, setSignupName] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [showSignupPw, setShowSignupPw] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(true);

  // Forgot password fields
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [showNewPw, setShowNewPw] = useState(false);
  const [showConfirmNewPw, setShowConfirmNewPw] = useState(false);
  const [autoLoginAfterReset, setAutoLoginAfterReset] = useState(true);

  useEffect(() => {
    if (otpCountdown <= 0) return;
    const t = setInterval(() => {
      setOtpCountdown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(t);
  }, [otpCountdown]);

  const resetOtpState = () => {
    setError(null);
    setOtpSent(false);
    setOtpCode("");
    setOtpToken("");
    setDemoOtp(null);
    setOtpCountdown(0);
    setDestVerified(false);
    setMaskedDest("");
  };

  const switchMode = (next: "login" | "signup" | "forgot") => {
    if (next === "forgot") {
      setResetSuccessBanner(null);
      setNewPassword("");
      setConfirmNewPassword("");
      const trimmed = identifier.trim();
      if (trimmed) {
        if (trimmed.includes("@")) {
          setOtpChannel("email");
          setOtpEmail(trimmed);
        } else {
          setOtpChannel("phone");
          setOtpPhone(trimmed);
        }
      }
    } else if (next === "signup") {
      setResetSuccessBanner(null);
    }
    setMode(next);
    resetOtpState();
  };

  const switchChannel = (ch: OtpChannel) => {
    setOtpChannel(ch);
    resetOtpState();
  };

  const currentOtpDestination = otpChannel === "phone" ? otpPhone : otpEmail;

  const handleSendOtp = async () => {
    setError(null);
    if (!currentOtpDestination.trim()) {
      setError(
        otpChannel === "phone"
          ? "Please enter your Bangladesh mobile number (01XXXXXXXXX)."
          : "Please enter your email address."
      );
      return;
    }
    // For Forgot Password, verify that an account actually exists before sending an OTP
    if (mode === "forgot" && !checkAccountExists(otpChannel, currentOtpDestination)) {
      setError(
        otpChannel === "email"
          ? "No GigaMart BD account found with this email address. Check your spelling or create a new account."
          : "No GigaMart BD account found with this mobile number. Check your number or create a new account."
      );
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          channel: otpChannel,
          destination: currentOtpDestination,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || "Unable to send OTP.");
      } else {
        setOtpSent(true);
        setOtpToken(data.otpToken || "");
        setDemoOtp(data.demoOtp || null);
        setDeliveryMode(data.deliveryMode || "sandbox");
        setDeliveryProvider(data.provider || "");
        setMaskedDest(data.maskedDestination || currentOtpDestination);
        setOtpCountdown(data.resendAfter || 60);
        setOtpCode("");
        showToast(data.message || `OTP sent to ${data.maskedDestination}`);
      }
    } catch {
      setError("Network issue while sending OTP. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyOtp = async (): Promise<boolean> => {
    setError(null);
    setBusy(true);
    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          otpToken,
          code: otpCode,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || "Invalid verification code.");
        return false;
      }
      setDestVerified(true);
      return true;
    } catch {
      setError("Unable to verify OTP. Please try again.");
      return false;
    } finally {
      setBusy(false);
    }
  };

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!identifier.trim() || !loginPassword) {
      setError("Please enter your phone/email and password.");
      return;
    }
    setBusy(true);
    await new Promise((r) => setTimeout(r, 300));
    const result = authenticateWithPassword(identifier, loginPassword);
    setBusy(false);
    if (!result.ok) {
      setError(result.error || "Sign in failed.");
      return;
    }
    onSuccess?.();
  };

  const handleOtpLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpSent) {
      await handleSendOtp();
      return;
    }
    const ok = await handleVerifyOtp();
    if (!ok) return;
    authenticateWithOtp(otpChannel, currentOtpDestination);
    onSuccess?.();
  };

  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!agreeTerms) {
      setError("Please agree to GigaMart BD's Terms of Use & Privacy Policy.");
      return;
    }
    if (!signupName.trim()) {
      setError("Please enter your full name.");
      return;
    }
    if (!otpSent) {
      setError(
        `Please click "Send OTP" to verify your ${otpChannel === "phone" ? "mobile number" : "email address"} first.`
      );
      return;
    }
    if (!destVerified) {
      const ok = await handleVerifyOtp();
      if (!ok) return;
    }
    setBusy(true);
    await new Promise((r) => setTimeout(r, 320));
    const result = registerAccount({
      name: signupName,
      phone: otpPhone || "01700000000",
      email: otpEmail,
      password: signupPassword,
      verified: true,
    });
    setBusy(false);
    if (!result.ok) {
      setError(result.error || "Unable to create account.");
      return;
    }
    onSuccess?.();
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!otpSent) {
      await handleSendOtp();
      return;
    }
    if (!destVerified) {
      await handleVerifyOtp();
      return;
    }
    if (newPassword.length < 6) {
      setError("New password must be at least 6 characters long.");
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setError("Passwords do not match. Please re-enter the same new password.");
      return;
    }
    const res = resetAccountPassword(currentOtpDestination, newPassword, {
      autoLogin: autoLoginAfterReset,
    });
    if (!res.ok) {
      setError(res.error || "Unable to reset password.");
      return;
    }
    if (autoLoginAfterReset) {
      onSuccess?.();
      return;
    }
    setIdentifier(currentOtpDestination);
    setLoginPassword("");
    setResetSuccessBanner(
      "Your new password is saved! Sign in below with your new password."
    );
    switchMode("login");
    setLoginMethod("password");
  };

  const handleSocialLogin = async (provider: "google" | "facebook") => {
    setError(null);
    setSocialBusy(provider);
    await new Promise((r) => setTimeout(r, 480));
    loginUser({
      name: provider === "google" ? "Snigdha Rahman" : "Arif Hasan",
      phone: "01715-889900",
      email: provider === "google" ? "snigdha.bd@gmail.com" : "arif.hasan@facebook.com",
      verified: true,
      provider,
      points: 250,
    });
    setSocialBusy(null);
    onSuccess?.();
  };

  const pwStrength = getPasswordStrength(signupPassword);
  const resetPwStrength = getPasswordStrength(newPassword);

  const renderOtpChannelSwitcher = () => (
    <div className="otp-channel-pills" role="group" aria-label="Choose OTP delivery method">
      <button
        type="button"
        className={`otp-channel-pill ${otpChannel === "phone" ? "active" : ""}`}
        onClick={() => switchChannel("phone")}
      >
        <Phone size={13} /> Send OTP to Phone (SMS)
      </button>
      <button
        type="button"
        className={`otp-channel-pill ${otpChannel === "email" ? "active" : ""}`}
        onClick={() => switchChannel("email")}
      >
        <Mail size={13} /> Send OTP to Email
      </button>
    </div>
  );

  const renderOtpStatusBanner = () => {
    if (!otpSent) return null;
    if (deliveryMode === "live") {
      return (
        <div className="auth-sms-preview live">
          <Send size={14} />
          <span>
            Live OTP sent to <strong>{maskedDest}</strong> via <strong>{deliveryProvider}</strong>. Check your{" "}
            {otpChannel === "email" ? "inbox / spam folder" : "SMS messages"}.
          </span>
        </div>
      );
    }
    return (
      <div className="auth-sms-preview">
        <MessageSquare size={14} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div>
            {otpChannel === "email" ? "Inbox" : "SMS"} Preview ({maskedDest}):{" "}
            <strong>{demoOtp}</strong>
          </div>
          <div style={{ fontSize: "10.5px", opacity: 0.85 }}>
            Sandbox preview · Add SMTP/Resend or SMS key in Vercel Env for live delivery
          </div>
        </div>
        {demoOtp && (
          <button type="button" onClick={() => setOtpCode(demoOtp)}>
            Auto-fill
          </button>
        )}
      </div>
    );
  };

  return (
    <div className={`auth-card-shell ${compact ? "compact" : ""}`}>
      {/* Daraz Signature Top Tabs */}
      {mode !== "forgot" ? (
        <div className="auth-top-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={mode === "login"}
            className={`auth-top-tab ${mode === "login" ? "active" : ""}`}
            onClick={() => switchMode("login")}
          >
            Login
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "signup"}
            className={`auth-top-tab ${mode === "signup" ? "active" : ""}`}
            onClick={() => switchMode("signup")}
          >
            Sign Up
          </button>
        </div>
      ) : (
        <div className="auth-forgot-header">
          <button
            type="button"
            className="auth-back-link"
            onClick={() => switchMode("login")}
          >
            <ArrowLeft size={15} /> Back to Login
          </button>
          <h3>Reset Password via Phone or Email OTP</h3>
        </div>
      )}

      {/* Animated Tab Body */}
      <div key={`${mode}-${loginMethod}`} className="auth-pane-animate">
        {resetSuccessBanner && mode === "login" && (
          <div className="auth-success-alert" role="status">
            <CheckCircle2 size={15} style={{ flexShrink: 0 }} />
            <span>{resetSuccessBanner}</span>
          </div>
        )}

        {error && (
          <div className="auth-error-alert" role="alert">
            <div>{error}</div>
            {mode === "login" && error.toLowerCase().includes("incorrect password") && (
              <button
                type="button"
                className="auth-inline-link"
                style={{ marginTop: "6px", display: "inline-block" }}
                onClick={() => switchMode("forgot")}
              >
                Forgot password? Click here to create a new password →
              </button>
            )}
            {mode === "forgot" && error.toLowerCase().includes("no gigamart bd account") && (
              <button
                type="button"
                className="auth-inline-link"
                style={{ marginTop: "6px", display: "inline-block" }}
                onClick={() => switchMode("signup")}
              >
                New to GigaMart BD? Create an account instead →
              </button>
            )}
          </div>
        )}

        {/* ==================== LOGIN MODE ==================== */}
        {mode === "login" && (
          <>
            <div className="auth-submethod-bar">
              <button
                type="button"
                className={`auth-submethod-btn ${loginMethod === "password" ? "active" : ""}`}
                onClick={() => {
                  setLoginMethod("password");
                  setError(null);
                }}
              >
                <Lock size={13} /> Password
              </button>
              <button
                type="button"
                className={`auth-submethod-btn ${loginMethod === "otp" ? "active" : ""}`}
                onClick={() => {
                  setLoginMethod("otp");
                  resetOtpState();
                }}
              >
                <KeyRound size={13} /> Phone / Email OTP
              </button>
            </div>

            {loginMethod === "password" ? (
              <form onSubmit={handlePasswordLogin} className="auth-form">
                <div className="auth-field">
                  <label htmlFor="auth-identifier">Phone Number or Email</label>
                  <div className="auth-input-wrap">
                    <Mail size={16} className="auth-input-icon" />
                    <input
                      id="auth-identifier"
                      type="text"
                      required
                      placeholder="01XXXXXXXXX or email@example.com"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                    />
                  </div>
                </div>

                <div className="auth-field">
                  <div className="auth-label-row">
                    <label htmlFor="auth-password">Password</label>
                    <button
                      type="button"
                      className="auth-inline-link"
                      onClick={() => switchMode("forgot")}
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="auth-input-wrap">
                    <Lock size={16} className="auth-input-icon" />
                    <input
                      id="auth-password"
                      type={showLoginPw ? "text" : "password"}
                      required
                      placeholder="Please enter your password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                    />
                    <button
                      type="button"
                      className="auth-eye-btn"
                      aria-label={showLoginPw ? "Hide password" : "Show password"}
                      onClick={() => setShowLoginPw((v) => !v)}
                    >
                      {showLoginPw ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <div className="auth-demo-hint">
                  <span>Customer demo:</span>
                  <button
                    type="button"
                    onClick={() => {
                      setIdentifier("01711223344");
                      setLoginPassword("demo1234");
                      setError(null);
                    }}
                  >
                    Fill 01711223344 / demo1234
                  </button>
                </div>

                <button type="submit" className="auth-submit-btn" disabled={busy}>
                  {busy ? (
                    <>
                      <Loader2 size={16} className="spin" /> Signing In...
                    </>
                  ) : (
                    "LOGIN"
                  )}
                </button>
              </form>
            ) : (
              <form onSubmit={handleOtpLoginSubmit} className="auth-form">
                {renderOtpChannelSwitcher()}

                <div className="auth-field">
                  <label htmlFor="auth-otp-dest">
                    {otpChannel === "phone" ? "Bangladesh Mobile Number" : "Your Email Address"}
                  </label>
                  <div className="auth-phone-row">
                    {otpChannel === "phone" ? (
                      <span className="auth-bd-prefix">BD +880</span>
                    ) : (
                      <span className="auth-bd-prefix">
                        <Mail size={13} />
                      </span>
                    )}
                    <input
                      id="auth-otp-dest"
                      type={otpChannel === "phone" ? "tel" : "email"}
                      required
                      placeholder={
                        otpChannel === "phone" ? "01XXXXXXXXX" : "you@gmail.com"
                      }
                      value={currentOtpDestination}
                      onChange={(e) =>
                        otpChannel === "phone"
                          ? setOtpPhone(e.target.value)
                          : setOtpEmail(e.target.value)
                      }
                      disabled={otpSent && otpCountdown > 0}
                    />
                    <button
                      type="button"
                      className="auth-send-otp-btn"
                      disabled={busy || otpCountdown > 0}
                      onClick={handleSendOtp}
                    >
                      {otpCountdown > 0 ? `${otpCountdown}s` : otpSent ? "Resend" : "Send OTP"}
                    </button>
                  </div>
                </div>

                {otpSent && (
                  <div className="auth-otp-section">
                    {renderOtpStatusBanner()}
                    <label className="auth-otp-label">
                      Enter 6-Digit {otpChannel === "email" ? "Email" : "SMS"} Verification Code
                    </label>
                    <OtpSixBoxInput value={otpCode} onChange={setOtpCode} disabled={busy} />
                  </div>
                )}

                <button type="submit" className="auth-submit-btn" disabled={busy}>
                  {busy ? (
                    <>
                      <Loader2 size={16} className="spin" /> Verifying...
                    </>
                  ) : otpSent ? (
                    "VERIFY & LOGIN"
                  ) : otpChannel === "email" ? (
                    "SEND OTP TO EMAIL"
                  ) : (
                    "SEND OTP TO PHONE"
                  )}
                </button>
              </form>
            )}
          </>
        )}

        {/* ==================== SIGN UP MODE ==================== */}
        {mode === "signup" && (
          <form onSubmit={handleSignupSubmit} className="auth-form">
            <div className="auth-welcome-strip">
              <Sparkles size={14} />
              <span>
                Verify via <strong>Phone SMS or Email</strong> to earn{" "}
                <strong>+200 Points</strong> &amp; <strong>৳100 OFF</strong>
              </span>
            </div>

            {renderOtpChannelSwitcher()}

            <div className="auth-field">
              <label htmlFor="signup-verify-dest">
                {otpChannel === "phone"
                  ? "Mobile Number to Verify *"
                  : "Email Address to Verify *"}
              </label>
              <div className="auth-phone-row">
                {otpChannel === "phone" ? (
                  <span className="auth-bd-prefix">BD +880</span>
                ) : (
                  <span className="auth-bd-prefix">
                    <Mail size={13} />
                  </span>
                )}
                <input
                  id="signup-verify-dest"
                  type={otpChannel === "phone" ? "tel" : "email"}
                  required
                  placeholder={otpChannel === "phone" ? "01XXXXXXXXX" : "you@gmail.com"}
                  value={currentOtpDestination}
                  onChange={(e) => {
                    if (otpChannel === "phone") setOtpPhone(e.target.value);
                    else setOtpEmail(e.target.value);
                    setDestVerified(false);
                  }}
                />
                {destVerified ? (
                  <span className="auth-verified-chip">
                    <CheckCircle2 size={13} /> Verified
                  </span>
                ) : (
                  <button
                    type="button"
                    className="auth-send-otp-btn"
                    disabled={busy || otpCountdown > 0}
                    onClick={handleSendOtp}
                  >
                    {otpCountdown > 0 ? `${otpCountdown}s` : otpSent ? "Resend" : "Send OTP"}
                  </button>
                )}
              </div>
            </div>

            {otpSent && !destVerified && (
              <div className="auth-otp-section">
                {renderOtpStatusBanner()}
                <OtpSixBoxInput value={otpCode} onChange={setOtpCode} disabled={busy} />
              </div>
            )}

            <div className="auth-field">
              <label htmlFor="signup-name">Full Name *</label>
              <div className="auth-input-wrap">
                <User size={16} className="auth-input-icon" />
                <input
                  id="signup-name"
                  type="text"
                  required
                  placeholder="First & Last Name (e.g. Snigdha Rahman)"
                  value={signupName}
                  onChange={(e) => setSignupName(e.target.value)}
                />
              </div>
            </div>

            {otpChannel === "email" ? (
              <div className="auth-field">
                <label htmlFor="signup-secondary-phone">Mobile Number (for Delivery) *</label>
                <div className="auth-input-wrap">
                  <Phone size={16} className="auth-input-icon" />
                  <input
                    id="signup-secondary-phone"
                    type="tel"
                    required
                    placeholder="01XXXXXXXXX"
                    value={otpPhone}
                    onChange={(e) => setOtpPhone(e.target.value)}
                  />
                </div>
              </div>
            ) : (
              <div className="auth-field">
                <label htmlFor="signup-secondary-email">Email Address (Optional)</label>
                <div className="auth-input-wrap">
                  <Mail size={16} className="auth-input-icon" />
                  <input
                    id="signup-secondary-email"
                    type="email"
                    placeholder="you@gmail.com"
                    value={otpEmail}
                    onChange={(e) => setOtpEmail(e.target.value)}
                  />
                </div>
              </div>
            )}

            <div className="auth-field">
              <label htmlFor="signup-pw">Password * (Min 6 characters)</label>
              <div className="auth-input-wrap">
                <Lock size={16} className="auth-input-icon" />
                <input
                  id="signup-pw"
                  type={showSignupPw ? "text" : "password"}
                  required
                  minLength={6}
                  placeholder="Create a strong password"
                  value={signupPassword}
                  onChange={(e) => setSignupPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="auth-eye-btn"
                  aria-label={showSignupPw ? "Hide password" : "Show password"}
                  onClick={() => setShowSignupPw((v) => !v)}
                >
                  {showSignupPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {signupPassword && (
                <div className="pw-strength-wrap">
                  <div className="pw-strength-track">
                    <div
                      className="pw-strength-bar"
                      style={{ width: `${pwStrength.score}%`, background: pwStrength.color }}
                    />
                  </div>
                  <span style={{ color: pwStrength.color, fontWeight: 700, fontSize: "11px" }}>
                    {pwStrength.label}
                  </span>
                </div>
              )}
            </div>

            <label className="auth-terms-check">
              <input
                type="checkbox"
                checked={agreeTerms}
                onChange={(e) => setAgreeTerms(e.target.checked)}
              />
              <span>
                By creating an account, I agree to GigaMart BD&apos;s{" "}
                <Link href="/page/terms-conditions">Terms of Use</Link> &amp;{" "}
                <Link href="/page/privacy-policy">Privacy Policy</Link>.
              </span>
            </label>

            <button type="submit" className="auth-submit-btn signup" disabled={busy}>
              {busy ? (
                <>
                  <Loader2 size={16} className="spin" /> Creating Account...
                </>
              ) : (
                "VERIFY OTP & CREATE ACCOUNT"
              )}
            </button>
          </form>
        )}

        {/* ==================== FORGOT PASSWORD MODE ==================== */}
        {mode === "forgot" && (
          <form onSubmit={handleForgotSubmit} className="auth-form">
            {/* 3-Step Visual Progress Tracker */}
            <div className="forgot-steps-bar" aria-label="Password reset progress">
              <div className={`forgot-step ${!otpSent ? "active" : "done"}`}>
                <span className="forgot-step-num">{otpSent ? "✓" : "1"}</span>
                <span>Find Account</span>
              </div>
              <div className={`forgot-step ${otpSent && !destVerified ? "active" : destVerified ? "done" : ""}`}>
                <span className="forgot-step-num">{destVerified ? "✓" : "2"}</span>
                <span>Verify OTP</span>
              </div>
              <div className={`forgot-step ${destVerified ? "active" : ""}`}>
                <span className="forgot-step-num">3</span>
                <span>New Password</span>
              </div>
            </div>

            {!destVerified ? (
              <>
                <p style={{ margin: "0 0 6px", fontSize: "12.5px", color: "#4b5563", lineHeight: 1.45 }}>
                  No need to contact support! Choose Phone SMS or Email to verify your account and create a new password in seconds.
                </p>
                {renderOtpChannelSwitcher()}

                <div className="auth-field">
                  <label htmlFor="forgot-dest">
                    {otpChannel === "phone" ? "Registered Mobile Number" : "Registered Email Address"}
                  </label>
                  <div className="auth-phone-row">
                    {otpChannel === "phone" ? (
                      <span className="auth-bd-prefix">BD +880</span>
                    ) : (
                      <span className="auth-bd-prefix">
                        <Mail size={13} />
                      </span>
                    )}
                    <input
                      id="forgot-dest"
                      type={otpChannel === "phone" ? "tel" : "email"}
                      required
                      placeholder={otpChannel === "phone" ? "01711223344" : "tanvir@gigamartbd.com"}
                      value={currentOtpDestination}
                      onChange={(e) =>
                        otpChannel === "phone"
                          ? setOtpPhone(e.target.value)
                          : setOtpEmail(e.target.value)
                      }
                      disabled={otpSent && otpCountdown > 0}
                    />
                    <button
                      type="button"
                      className="auth-send-otp-btn"
                      disabled={busy || otpCountdown > 0}
                      onClick={handleSendOtp}
                    >
                      {otpCountdown > 0 ? `${otpCountdown}s` : otpSent ? "Resend" : "Send OTP"}
                    </button>
                  </div>
                </div>

                {otpSent && (
                  <div className="auth-otp-section">
                    {renderOtpStatusBanner()}
                    <label className="auth-otp-label">
                      Enter 6-Digit {otpChannel === "email" ? "Email" : "SMS"} Reset Code
                    </label>
                    <OtpSixBoxInput value={otpCode} onChange={setOtpCode} disabled={busy} />
                  </div>
                )}
              </>
            ) : (
              <>
                <div className="auth-success-alert" style={{ marginBottom: "6px" }}>
                  <CheckCircle2 size={15} style={{ flexShrink: 0 }} />
                  <span>
                    Account verified ({maskedDest || currentOtpDestination}). Create your new password below.
                  </span>
                </div>

                <div className="auth-field">
                  <label htmlFor="forgot-new-pw">Create New Password * (Min 6 characters)</label>
                  <div className="auth-input-wrap">
                    <Lock size={16} className="auth-input-icon" />
                    <input
                      id="forgot-new-pw"
                      type={showNewPw ? "text" : "password"}
                      required
                      minLength={6}
                      placeholder="Enter a strong new password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                    />
                    <button
                      type="button"
                      className="auth-eye-btn"
                      aria-label={showNewPw ? "Hide new password" : "Show new password"}
                      onClick={() => setShowNewPw((v) => !v)}
                    >
                      {showNewPw ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  {newPassword && (
                    <div className="pw-strength-wrap">
                      <div className="pw-strength-track">
                        <div
                          className="pw-strength-bar"
                          style={{ width: `${resetPwStrength.score}%`, background: resetPwStrength.color }}
                        />
                      </div>
                      <span style={{ color: resetPwStrength.color, fontWeight: 700, fontSize: "11px" }}>
                        {resetPwStrength.label}
                      </span>
                    </div>
                  )}
                </div>

                <div className="auth-field">
                  <label htmlFor="forgot-confirm-pw">Confirm New Password *</label>
                  <div className="auth-input-wrap">
                    <Lock size={16} className="auth-input-icon" />
                    <input
                      id="forgot-confirm-pw"
                      type={showConfirmNewPw ? "text" : "password"}
                      required
                      minLength={6}
                      placeholder="Re-enter your new password"
                      value={confirmNewPassword}
                      onChange={(e) => setConfirmNewPassword(e.target.value)}
                    />
                    <button
                      type="button"
                      className="auth-eye-btn"
                      aria-label={showConfirmNewPw ? "Hide confirm password" : "Show confirm password"}
                      onClick={() => setShowConfirmNewPw((v) => !v)}
                    >
                      {showConfirmNewPw ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  {confirmNewPassword && (
                    <div
                      style={{
                        fontSize: "11.5px",
                        fontWeight: 600,
                        marginTop: "4px",
                        color: newPassword === confirmNewPassword ? "#0e7a40" : "#dc2626",
                      }}
                    >
                      {newPassword === confirmNewPassword
                        ? "✓ Passwords match"
                        : "✕ Passwords do not match"}
                    </div>
                  )}
                </div>

                <label className="auth-terms-check" style={{ marginTop: "2px" }}>
                  <input
                    type="checkbox"
                    checked={autoLoginAfterReset}
                    onChange={(e) => setAutoLoginAfterReset(e.target.checked)}
                  />
                  <span>Sign me in automatically after saving my new password</span>
                </label>
              </>
            )}

            <button type="submit" className="auth-submit-btn" disabled={busy}>
              {busy ? (
                <>
                  <Loader2 size={16} className="spin" /> Processing...
                </>
              ) : !otpSent ? (
                `SEND RESET CODE TO ${otpChannel.toUpperCase()}`
              ) : !destVerified ? (
                "VERIFY CODE & CONTINUE"
              ) : autoLoginAfterReset ? (
                "SAVE NEW PASSWORD & SIGN IN"
              ) : (
                "SAVE NEW PASSWORD"
              )}
            </button>

            <div
              style={{
                textAlign: "center",
                fontSize: "11.5px",
                color: "#6b7280",
                marginTop: "6px",
                lineHeight: 1.45,
              }}
            >
              Lost access to both your phone &amp; email?{" "}
              <Link href="/contact" style={{ color: "#f85606", fontWeight: 600 }}>
                Contact Support
              </Link>{" "}
              for manual recovery.
            </div>
          </form>
        )}

        {/* ==================== SOCIAL LOGIN + SEPARATE ADMIN LINK ==================== */}
        {mode !== "forgot" && (
          <>
            <div className="auth-divider">
              <span>Or, {mode === "login" ? "login" : "sign up"} with</span>
            </div>

            <div className="auth-social-row">
              <button
                type="button"
                className="auth-social-btn google"
                disabled={socialBusy !== null}
                onClick={() => handleSocialLogin("google")}
              >
                {socialBusy === "google" ? (
                  <Loader2 size={15} className="spin" />
                ) : (
                  <svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true">
                    <path fill="#EA4335" d="M12 10.2v3.9h5.4c-.2 1.3-1.5 3.8-5.4 3.8-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.3 14.6 2.4 12 2.4 6.7 2.4 2.4 6.7 2.4 12s4.3 9.6 9.6 9.6c5.5 0 9.2-3.9 9.2-9.4 0-.6-.1-1.1-.2-1.6H12z" />
                  </svg>
                )}
                <span>Google</span>
              </button>

              <button
                type="button"
                className="auth-social-btn facebook"
                disabled={socialBusy !== null}
                onClick={() => handleSocialLogin("facebook")}
              >
                {socialBusy === "facebook" ? (
                  <Loader2 size={15} className="spin" />
                ) : (
                  <svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true">
                    <path fill="#1877F2" d="M22.675 12c0-5.896-4.78-10.675-10.675-10.675S1.325 6.104 1.325 12c0 5.328 3.903 9.744 9.007 10.544v-7.458H7.621V12h2.711V9.644c0-2.676 1.594-4.154 4.032-4.154 1.168 0 2.39.208 2.39.208v2.628h-1.346c-1.326 0-1.74.823-1.74 1.668V12h2.96l-.473 3.086h-2.487v7.458c5.104-.8 9.007-5.216 9.007-10.544z" />
                  </svg>
                )}
                <span>Facebook</span>
              </button>
            </div>

            <div className="auth-security-foot">
              <ShieldCheck size={13} color="#0e7a40" />
              <span>256-Bit SSL · Protected by GigaMart Buyer Guarantee</span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
