"use client";

import React from "react";
import { usePathname } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import QuickViewModal from "@/components/QuickViewModal";
import AuthModal from "@/components/AuthModal";
import ToastBanner from "@/components/ToastBanner";

export default function StorefrontChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdminRoute = pathname?.startsWith("/admin");

  if (isAdminRoute) {
    return (
      <>
        <main className="admin-isolated-shell">{children}</main>
        <ToastBanner />
      </>
    );
  }

  return (
    <>
      <Header />
      <main className="page-transition-shell">{children}</main>
      <Footer />
      <QuickViewModal />
      <AuthModal />
      <ToastBanner />
    </>
  );
}
