"use client";

import React, { useEffect } from "react";
import { X } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import AuthExperience from "./AuthExperience";

export default function AuthModal() {
  const { authModalMode, closeAuthModal } = useStore();

  useEffect(() => {
    if (!authModalMode) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeAuthModal();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [authModalMode, closeAuthModal]);

  if (!authModalMode) return null;

  return (
    <div
      className="modal-backdrop auth-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={authModalMode === "login" ? "Sign in to GigaMart BD" : "Create GigaMart BD Account"}
      onClick={closeAuthModal}
    >
      <div className="auth-modal-box" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="modal-close-btn"
          aria-label="Close authentication modal"
          onClick={closeAuthModal}
        >
          <X size={16} />
        </button>

        <div className="auth-modal-brand-bar">
          <img
            src="/images/gigamart-logo.png"
            alt="GigaMart BD"
            style={{ height: "42px", width: "auto" }}
          />
        </div>

        <AuthExperience
          key={authModalMode}
          initialMode={authModalMode}
          compact
          onSuccess={closeAuthModal}
        />
      </div>
    </div>
  );
}
