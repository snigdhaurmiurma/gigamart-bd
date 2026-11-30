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
} from "lucide-react";
import { useStore } from "@/context/StoreContext";

interface AuthExperienceProps {
  initialMode?: "login" | "signup";
  compact?: boolean;
  onSuccess?: () => void;
}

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

function OtpSixBoxInput({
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
    authenticateWithPhoneOtp,
    resetAccountPassword,
    showToast,
  } = useStore();

  const [mode, setMode] = useState<"login" | "signup" | "forgot">(initialMode);
  const [loginMethod, setLoginMethod] = useState<"password" | "otp">("password");

  // Shared UI states
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [socialBusy, setSocialBusy] = useState<"google" | "facebook" | null>(null);

  // Login (Password)
  const [identifier, setIdentifier] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginPw, setShowLoginPw] = useState(false);

  // OTP state (used by Login OTP, Signup Phone Verify, and Forgot Password)
  const [otpPhone, setOtpPhone] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [expectedOtp, setExpectedOtp] = useState("");
  const [otpCountdown, setOtpCountdown] = useState(0);
  const [phoneVerified, setPhoneVerified] = useState(false);

  // Sign Up fields
  const [signupName, setSignupName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [showSignupPw, setShowSignupPw] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(true);

  // Forgot password fields
  const [newPassword, setNewPassword] = useState("");

  useEffect(() => {
    if (otpCountdown <= 0) return;
    const t = setInterval(() => {
      setOtpCountdown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(t);
  }, [otpCountdown]);

  const resetTransientState = () => {
    setError(null);
    setOtpSent(false);
    setOtpCode("");
    setExpectedOtp("");
    setOtpCountdown(0);
    setPhoneVerified(false);
  };

  const switchMode = (next: "login" | "signup" | "forgot") => {
    setMode(next);
    resetTransientState();
  };

  const handleSendOtp = async () => {
    setError(null);
    setBusy(true);
    try {
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: otpPhone }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || "Invalid mobile number.");
      } else {
        setOtpSent(true);
        setExpectedOtp(data.demoOtp);
        setOtpCountdown(data.expiresIn || 60);
        setOtpCode("");
        showToast(`SMS Code sent to ${data.maskedPhone}`);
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
          phone: otpPhone,
          code: otpCode,
          expectedCode: expectedOtp,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || "Invalid OTP code.");
        return false;
      }
      setPhoneVerified(true);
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
    await new Promise((r) => setTimeout(r, 320));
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
    authenticateWithPhoneOtp(otpPhone);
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
    if (otpSent && !phoneVerified) {
      const ok = await handleVerifyOtp();
      if (!ok) return;
    }
    setBusy(true);
    await new Promise((r) => setTimeout(r, 350));
    const result = registerAccount({
      name: signupName,
      phone: otpPhone,
      email: signupEmail,
      password: signupPassword,
      verified: phoneVerified,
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
    if (!phoneVerified) {
      const ok = await handleVerifyOtp();
      if (!ok) return;
      return;
    }
    const res = resetAccountPassword(otpPhone, newPassword);
    if (!res.ok) {
      setError(res.error || "Unable to reset password.");
      return;
    }
    setIdentifier(otpPhone);
    setLoginPassword("");
    switchMode("login");
    setLoginMethod("password");
  };

  const handleSocialLogin = async (provider: "google" | "facebook") => {
    setError(null);
    setSocialBusy(provider);
    await new Promise((r) => setTimeout(r, 520));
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
          <h3>Reset Password via SMS OTP</h3>
        </div>
      )}

      {/* Animated Tab Body */}
      <div key={`${mode}-${loginMethod}`} className="auth-pane-animate">
        {error && (
          <div className="auth-error-alert" role="alert">
            {error}
          </div>
        )}

        {/* ==================== LOGIN MODE ==================== */}
        {mode === "login" && (
          <>
            {/* Daraz-Style Sub-Toggle: Password vs Phone OTP */}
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
                  resetTransientState();
                }}
              >
                <Phone size={13} /> Phone Number OTP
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
                  <span>Demo account:</span>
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
                <div className="auth-field">
                  <label htmlFor="auth-otp-phone">Bangladesh Mobile Number</label>
                  <div className="auth-phone-row">
                    <span className="auth-bd-prefix">BD +880</span>
                    <input
                      id="auth-otp-phone"
                      type="tel"
                      required
                      placeholder="01XXXXXXXXX"
                      value={otpPhone}
                      onChange={(e) => setOtpPhone(e.target.value)}
                      disabled={otpSent && otpCountdown > 0}
                    />
                    <button
                      type="button"
                      className="auth-send-otp-btn"
                      disabled={busy || otpCountdown > 0}
                      onClick={handleSendOtp}
                    >
                      {otpCountdown > 0 ? `${otpCountdown}s` : otpSent ? "Resend" : "Send Code"}
                    </button>
                  </div>
                </div>

                {otpSent && (
                  <div className="auth-otp-section">
                    <div className="auth-sms-preview">
                      <MessageSquare size={14} />
                      <span>
                        SMS from <strong>GigaMart BD</strong>: Code <strong>{expectedOtp}</strong>
                      </span>
                      <button type="button" onClick={() => setOtpCode(expectedOtp)}>
                        Auto-fill
                      </button>
                    </div>
                    <label className="auth-otp-label">Enter 6-Digit SMS Verification Code</label>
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
                  ) : (
                    "SEND SMS VERIFICATION CODE"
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
                New members get <strong>+200 Reward Points</strong> &amp; <strong>৳100 OFF</strong> (code: WELCOME100)
              </span>
            </div>

            <div className="auth-field">
              <label htmlFor="signup-phone">Phone Number *</label>
              <div className="auth-phone-row">
                <span className="auth-bd-prefix">BD +880</span>
                <input
                  id="signup-phone"
                  type="tel"
                  required
                  placeholder="01XXXXXXXXX"
                  value={otpPhone}
                  onChange={(e) => {
                    setOtpPhone(e.target.value);
                    setPhoneVerified(false);
                  }}
                />
                {phoneVerified ? (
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

            {otpSent && !phoneVerified && (
              <div className="auth-otp-section">
                <div className="auth-sms-preview">
                  <MessageSquare size={14} />
                  <span>
                    SMS Code: <strong>{expectedOtp}</strong>
                  </span>
                  <button type="button" onClick={() => setOtpCode(expectedOtp)}>
                    Auto-fill
                  </button>
                </div>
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

            <div className="auth-field">
              <label htmlFor="signup-email">Email Address (Optional)</label>
              <div className="auth-input-wrap">
                <Mail size={16} className="auth-input-icon" />
                <input
                  id="signup-email"
                  type="email"
                  placeholder="you@example.com"
                  value={signupEmail}
                  onChange={(e) => setSignupEmail(e.target.value)}
                />
              </div>
            </div>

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
                "CREATE ACCOUNT"
              )}
            </button>
          </form>
        )}

        {/* ==================== FORGOT PASSWORD MODE ==================== */}
        {mode === "forgot" && (
          <form onSubmit={handleForgotSubmit} className="auth-form">
            <p style={{ margin: "0 0 12px", fontSize: "12.5px", color: "#6b7280" }}>
              Enter your registered Bangladesh mobile number to receive a 6-digit SMS reset code.
            </p>
            <div className="auth-field">
              <label htmlFor="forgot-phone">Registered Mobile Number</label>
              <div className="auth-phone-row">
                <span className="auth-bd-prefix">BD +880</span>
                <input
                  id="forgot-phone"
                  type="tel"
                  required
                  placeholder="01711223344"
                  value={otpPhone}
                  onChange={(e) => setOtpPhone(e.target.value)}
                  disabled={phoneVerified}
                />
                {!phoneVerified && (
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

            {otpSent && !phoneVerified && (
              <div className="auth-otp-section">
                <div className="auth-sms-preview">
                  <MessageSquare size={14} />
                  <span>
                    Reset SMS Code: <strong>{expectedOtp}</strong>
                  </span>
                  <button type="button" onClick={() => setOtpCode(expectedOtp)}>
                    Auto-fill
                  </button>
                </div>
                <OtpSixBoxInput value={otpCode} onChange={setOtpCode} disabled={busy} />
              </div>
            )}

            {phoneVerified && (
              <div className="auth-field">
                <label htmlFor="forgot-new-pw">Set New Password *</label>
                <div className="auth-input-wrap">
                  <Lock size={16} className="auth-input-icon" />
                  <input
                    id="forgot-new-pw"
                    type="password"
                    required
                    minLength={6}
                    placeholder="Enter new password (min 6 chars)"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                </div>
              </div>
            )}

            <button type="submit" className="auth-submit-btn" disabled={busy}>
              {busy ? (
                <>
                  <Loader2 size={16} className="spin" /> Processing...
                </>
              ) : !otpSent ? (
                "SEND RESET CODE"
              ) : !phoneVerified ? (
                "VERIFY CODE"
              ) : (
                "UPDATE PASSWORD"
              )}
            </button>
          </form>
        )}

        {/* ==================== SOCIAL LOGIN DIVIDER ==================== */}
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
              <span>256-Bit SSL Encrypted · Protected by GigaMart Buyer Guarantee</span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
