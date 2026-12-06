"use client";

import React, { useState } from "react";
import {
  X,
  ShieldCheck,
  Lock,
  CheckCircle2,
  CreditCard,
  Smartphone,
  Loader2,
} from "lucide-react";
import { formatBDT } from "@/data/catalog";

interface PaymentGatewayModalProps {
  method: "bkash" | "nagad" | "rocket" | "card";
  amount: number;
  sessionId: string;
  customerName: string;
  defaultPhone: string;
  onSuccess: (result: { transactionId: string; paidAt: string }) => void;
  onClose: () => void;
}

const GATEWAY_THEME = {
  bkash: {
    name: "bKash Payment",
    bnSubtitle: "বিকাশ মার্চেন্ট পেমেন্ট গেটওয়ে",
    headerBg: "linear-gradient(135deg, #e2136e 0%, #c81060 100%)",
    accent: "#e2136e",
    merchant: "GigaMart BD Official (01711-000000)",
  },
  nagad: {
    name: "Nagad Payment",
    bnSubtitle: "নগদ মার্চেন্ট পেমেন্ট গেটওয়ে",
    headerBg: "linear-gradient(135deg, #ed1c24 0%, #f58220 100%)",
    accent: "#ed1c24",
    merchant: "GigaMart BD Official (01811-000000)",
  },
  rocket: {
    name: "Rocket (DBBL) Payment",
    bnSubtitle: "ডাচ-বাংলা রকেট মোবাইল পেমেন্ট",
    headerBg: "linear-gradient(135deg, #8c3494 0%, #5b1f63 100%)",
    accent: "#8c3494",
    merchant: "GigaMart BD Official (Biller #4482)",
  },
  card: {
    name: "SSLCommerz Card Checkout",
    bnSubtitle: "Visa · Mastercard · Amex · NexusPay",
    headerBg: "linear-gradient(135deg, #0f172a 0%, #0e7a40 100%)",
    accent: "#0e7a40",
    merchant: "GigaMart BD · 256-Bit SSL Encrypted",
  },
};

export default function PaymentGatewayModal({
  method,
  amount,
  sessionId,
  customerName,
  defaultPhone,
  onSuccess,
  onClose,
}: PaymentGatewayModalProps) {
  const theme = GATEWAY_THEME[method];
  const isCard = method === "card";

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [walletNumber, setWalletNumber] = useState(
    defaultPhone.replace(/\D/g, "").slice(0, 11) || "017"
  );
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [cardName, setCardName] = useState(customerName || "");
  const [otp, setOtp] = useState("");
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const formatCardInput = (raw: string) => {
    const digits = raw.replace(/\D/g, "").slice(0, 16);
    return digits.replace(/(\d{4})(?=\d)/g, "$1 ");
  };

  const formatExpiryInput = (raw: string) => {
    const digits = raw.replace(/\D/g, "").slice(0, 4);
    if (digits.length >= 3) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    return digits;
  };

  const handleProceedToOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (isCard) {
      const digits = cardNumber.replace(/\D/g, "");
      if (digits.length < 13) {
        setError("Please enter a valid 16-digit card number (or click Fill Test Visa Card).");
        return;
      }
      if (!/^\d{2}\/\d{2}$/.test(cardExpiry)) {
        setError("Enter expiry in MM/YY format (e.g. 08/29).");
        return;
      }
      if (!/^\d{3,4}$/.test(cardCvv)) {
        setError("Enter a valid 3 or 4 digit CVV.");
        return;
      }
      if (!cardName.trim()) {
        setError("Enter cardholder name.");
        return;
      }
      setStep(2);
      return;
    }

    const cleaned = walletNumber.replace(/\D/g, "");
    if (!/^01[3-9]\d{8}$/.test(cleaned)) {
      setError("সঠিক ১১ সংখ্যার বাংলাদেশি মোবাইল নম্বর দিন (যেমন: 01711223344)।");
      return;
    }
    setStep(2);
  };

  const handleVerifyPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/payments/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          method,
          amount,
          walletNumber,
          otp,
          pin,
          cardNumber,
          cardExpiry,
          cardCvv,
          cardName,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || "Payment verification failed.");
        setLoading(false);
        return;
      }

      setStep(3);
      setTimeout(() => {
        onSuccess({
          transactionId: data.transactionId,
          paidAt: data.paidAt,
        });
      }, 950);
    } catch {
      setError("Network error while verifying payment. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={theme.name}>
      <div className="payment-modal-box">
        {/* Branded Gateway Header */}
        <div className="payment-modal-header" style={{ background: theme.headerBg }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", fontWeight: 800, fontSize: "17px" }}>
              {isCard ? <CreditCard size={20} /> : <Smartphone size={20} />}
              <span>{theme.name}</span>
            </div>
            <div className="bn" style={{ fontSize: "11.5px", opacity: 0.9, marginTop: "2px" }}>
              {theme.bnSubtitle}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            aria-label="Cancel payment"
            style={{
              background: "rgba(255,255,255,0.18)",
              border: "none",
              color: "#fff",
              width: "30px",
              height: "30px",
              borderRadius: "50%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
            }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Merchant & Amount Summary Bar */}
        <div className="payment-summary-strip">
          <div>
            <div style={{ fontSize: "11px", color: "#6b7280" }}>Merchant</div>
            <div style={{ fontSize: "12.5px", fontWeight: 700, color: "#111827" }}>
              {theme.merchant}
            </div>
            <div style={{ fontSize: "10.5px", color: "#6b7280" }}>Session: {sessionId}</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: "11px", color: "#6b7280" }}>Payable Amount</div>
            <div style={{ fontSize: "20px", fontWeight: 800, color: theme.accent }}>
              {formatBDT(amount)}
            </div>
          </div>
        </div>

        {/* Body Steps */}
        <div style={{ padding: "18px 20px 20px" }}>
          {step === 1 && (
            <form onSubmit={handleProceedToOtp}>
              {isCard ? (
                <>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
                    <span style={{ fontSize: "12.5px", fontWeight: 700, color: "#374151" }}>
                      Enter Card Details
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setCardNumber("4242 4242 4242 4242");
                        setCardExpiry("08/29");
                        setCardCvv("424");
                        setCardName(customerName || "CARDHOLDER NAME");
                        setError("");
                      }}
                      style={{
                        border: "1px dashed #0e7a40",
                        background: "#ebf7f0",
                        color: "#0e7a40",
                        borderRadius: "5px",
                        padding: "3px 8px",
                        fontSize: "11px",
                        fontWeight: 700,
                        cursor: "pointer",
                      }}
                    >
                      Fill Test Visa Card
                    </button>
                  </div>

                  <div className="form-group">
                    <label htmlFor="pg-card-num">Card Number *</label>
                    <input
                      id="pg-card-num"
                      type="text"
                      inputMode="numeric"
                      className="input-field"
                      placeholder="4242 4242 4242 4242"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(formatCardInput(e.target.value))}
                    />
                  </div>

                  <div className="form-grid-2">
                    <div className="form-group">
                      <label htmlFor="pg-card-exp">Expiry (MM/YY) *</label>
                      <input
                        id="pg-card-exp"
                        type="text"
                        inputMode="numeric"
                        className="input-field"
                        placeholder="08/29"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(formatExpiryInput(e.target.value))}
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="pg-card-cvv">CVV / CVC *</label>
                      <input
                        id="pg-card-cvv"
                        type="password"
                        inputMode="numeric"
                        maxLength={4}
                        className="input-field"
                        placeholder="123"
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, ""))}
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label htmlFor="pg-card-name">Cardholder Name *</label>
                    <input
                      id="pg-card-name"
                      type="text"
                      className="input-field"
                      placeholder="Name on card"
                      value={cardName}
                      onChange={(e) => setCardName(e.target.value)}
                    />
                  </div>
                </>
              ) : (
                <>
                  <div className="form-group">
                    <label htmlFor="pg-wallet-num" className="bn">
                      আপনার {theme.name} অ্যাকাউন্ট নম্বর দিন (11 Digits) *
                    </label>
                    <input
                      id="pg-wallet-num"
                      type="tel"
                      inputMode="numeric"
                      maxLength={11}
                      className="input-field"
                      style={{ fontSize: "16px", letterSpacing: "0.06em", fontWeight: 700 }}
                      placeholder="01XXXXXXXXX"
                      value={walletNumber}
                      onChange={(e) =>
                        setWalletNumber(e.target.value.replace(/\D/g, "").slice(0, 11))
                      }
                    />
                  </div>
                  <p className="bn" style={{ fontSize: "12px", color: "#6b7280", margin: "0 0 14px" }}>
                    পরবর্তী ধাপে আপনার মোবাইলে একটি ৬ সংখ্যার ভেরিফিকেশন কোড (OTP) পাঠানো হবে।
                  </p>
                </>
              )}

              {error && <div className="payment-error-box bn">{error}</div>}

              <div style={{ display: "flex", gap: "10px", marginTop: "8px" }}>
                <button type="button" className="btn-outline" style={{ flex: 1 }} onClick={onClose}>
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary"
                  style={{ flex: 1.5, background: theme.accent }}
                >
                  Proceed →
                </button>
              </div>
            </form>
          )}

          {step === 2 && (
            <form onSubmit={handleVerifyPayment}>
              <div
                style={{
                  background: "#f0fdf4",
                  border: "1px dashed #0e7a40",
                  borderRadius: "7px",
                  padding: "8px 12px",
                  fontSize: "12px",
                  color: "#065f46",
                  marginBottom: "14px",
                }}
                className="bn"
              >
                <strong>Sandbox / Test Verification:</strong> OTP বক্সে <code>123456</code>{" "}
                {!isCard ? "এবং যেকোনো ৪–৫ সংখ্যার PIN দিন।" : "লিখে Pay Now ক্লিক করুন।"}
              </div>

              <div className="form-group">
                <label htmlFor="pg-otp" className="bn">
                  {isCard ? "3D-Secure Bank OTP (6 Digits) *" : "৬ সংখ্যার ভেরিফিকেশন কোড (OTP) *"}
                </label>
                <input
                  id="pg-otp"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  className="input-field"
                  style={{ fontSize: "16px", letterSpacing: "0.2em", textAlign: "center", fontWeight: 700 }}
                  placeholder="123456"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                />
              </div>

              {!isCard && (
                <div className="form-group">
                  <label htmlFor="pg-pin" className="bn">
                    আপনার {theme.name} PIN দিন *
                  </label>
                  <input
                    id="pg-pin"
                    type="password"
                    inputMode="numeric"
                    maxLength={5}
                    required
                    className="input-field"
                    style={{ fontSize: "16px", letterSpacing: "0.3em", textAlign: "center", fontWeight: 700 }}
                    placeholder="•••••"
                    value={pin}
                    onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 5))}
                  />
                </div>
              )}

              {error && <div className="payment-error-box bn">{error}</div>}

              <div style={{ display: "flex", gap: "10px", marginTop: "8px" }}>
                <button
                  type="button"
                  className="btn-outline"
                  style={{ flex: 1 }}
                  disabled={loading}
                  onClick={() => {
                    setStep(1);
                    setError("");
                  }}
                >
                  ← Back
                </button>
                <button
                  type="submit"
                  className="btn-primary"
                  disabled={loading}
                  style={{ flex: 1.6, background: theme.accent }}
                >
                  {loading ? (
                    <>
                      <Loader2 size={16} className="spin-icon" /> Verifying...
                    </>
                  ) : (
                    <>Confirm Pay {formatBDT(amount)}</>
                  )}
                </button>
              </div>
            </form>
          )}

          {step === 3 && (
            <div style={{ textAlign: "center", padding: "20px 10px" }}>
              <CheckCircle2 size={54} color="#0e7a40" style={{ margin: "0 auto 10px" }} />
              <h3 style={{ margin: "0 0 6px", fontSize: "19px", fontWeight: 800 }}>
                Payment Verified Successfully!
              </h3>
              <p className="bn" style={{ margin: 0, fontSize: "13px", color: "#4b5563" }}>
                আপনার পেমেন্ট ({formatBDT(amount)}) সফলভাবে সম্পন্ন হয়েছে। অর্ডার কনফার্ম হচ্ছে...
              </p>
            </div>
          )}

          <div
            style={{
              marginTop: "14px",
              paddingTop: "10px",
              borderTop: "1px solid #f3f4f6",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "12px",
              fontSize: "11px",
              color: "#6b7280",
            }}
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
              <Lock size={12} color="#0e7a40" /> 256-Bit TLS Encrypted
            </span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
              <ShieldCheck size={12} color="#0e7a40" /> PCI-DSS Verified
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
