"use client";

import React from "react";
import { CheckCircle2 } from "lucide-react";
import { useStore } from "@/context/StoreContext";

export default function ToastBanner() {
  const { toastMessage } = useStore();
  if (!toastMessage) return null;

  return (
    <div className="toast-banner bn" role="status" aria-live="polite">
      <CheckCircle2 size={18} color="#22c55e" />
      <span>{toastMessage}</span>
    </div>
  );
}
