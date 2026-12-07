"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  MessageCircle,
  Home,
  LayoutGrid,
  ShoppingCart,
  User,
  Truck,
  ShieldCheck,
  ArrowUp,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";

export default function Footer() {
  const pathname = usePathname();
  const { categories, cartCount, setMobileDrawerOpen } = useStore();
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setShowScrollTop(window.scrollY > 380);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const topCategories = categories.slice(0, 6);

  return (
    <>
      {/* Authentic Daraz-Style Multi-Tier Footer */}
      <footer className="daraz-footer">
        {/* Tier 1: Light Gray Links & Location Column (#f4f4f6) */}
        <div className="daraz-footer-upper">
          <div className="container">
            <div className="daraz-footer-grid">
              <div>
                <h3 className="daraz-footer-heading">Customer Care</h3>
                <ul className="daraz-footer-links">
                  <li><Link href="/contact">Help Center</Link></li>
                  <li><Link href="/order-track">Track Your Order</Link></li>
                  <li><Link href="/page/delivery-policy">Shipping &amp; Delivery</Link></li>
                  <li><Link href="/page/return-policy">Returns &amp; Refunds</Link></li>
                  <li><Link href="/page/faq">How to Buy &amp; FAQ</Link></li>
                  <li><Link href="/contact">Contact Us</Link></li>
                </ul>
              </div>

              <div>
                <h3 className="daraz-footer-heading">GigaMart BD</h3>
                <ul className="daraz-footer-links">
                  <li><Link href="/page/about-us">About GigaMart</Link></li>
                  <li><Link href="/category/all">All Products</Link></li>
                  <li><Link href="/category/all?deals=1">Flash Sale Deals</Link></li>
                  <li><Link href="/page/terms-conditions">Terms &amp; Conditions</Link></li>
                  <li><Link href="/page/privacy-policy">Privacy Policy</Link></li>
                  <li><Link href="/wishlist">My Wishlist</Link></li>
                </ul>
              </div>

              <div>
                <h3 className="daraz-footer-heading">Top Categories</h3>
                <ul className="daraz-footer-links">
                  {topCategories.map((cat) => (
                    <li key={cat.slug}>
                      <Link href={`/category/${cat.slug}`}>{cat.name}</Link>
                    </li>
                  ))}
                  <li>
                    <Link href="/category/all" style={{ fontWeight: 700, color: "#f85606" }}>
                      Browse All Categories →
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <Link href="/" style={{ display: "inline-block", marginBottom: "10px" }}>
                  <img
                    src="/images/gigamart-logo.png"
                    alt="GigaMart — Smart Shopping || Fast & Easy"
                    style={{ height: "54px", width: "auto" }}
                  />
                </Link>
                <h3 className="daraz-footer-heading" style={{ marginBottom: "6px" }}>
                  Our Location
                </h3>
                <p style={{ fontSize: "12.5px", color: "#4b5563", margin: "0 0 12px", lineHeight: 1.65 }}>
                  <strong>Address:</strong> House # 6/14, Block # A, Lalmatia, Dhaka-1207, Bangladesh
                  <br />
                  <strong>Contact:</strong>{" "}
                  <a href="tel:+8801870699677" style={{ color: "#111827", fontWeight: 600 }}>
                    +88- 01870-699677
                  </a>
                  <br />
                  <strong>Email:</strong>{" "}
                  <a href="mailto:info@gigadigitalagency.com" style={{ color: "#f85606", fontWeight: 600 }}>
                    info@gigadigitalagency.com
                  </a>
                </p>
                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                  <Link href="/category/all" className="btn-primary" style={{ fontSize: "11.5px", padding: "6px 12px" }}>
                    Shop Now
                  </Link>
                  <Link href="/order-track" className="btn-outline" style={{ fontSize: "11.5px", padding: "6px 12px" }}>
                    Track Order
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tier 2: Pure White Payment Methods & Verified Bar */}
        <div className="daraz-footer-payments">
          <div className="container daraz-footer-pay-inner">
            <div>
              <div className="daraz-footer-subhead">Payment Methods</div>
              <div className="daraz-pay-badges">
                <span className="daraz-pay-chip" style={{ color: "#111827" }}>Cash on Delivery</span>
                <span className="daraz-pay-chip" style={{ color: "#e2136e", borderColor: "#fbcfe8" }}>bKash</span>
                <span className="daraz-pay-chip" style={{ color: "#ed1c24", borderColor: "#fecaca" }}>Nagad</span>
                <span className="daraz-pay-chip" style={{ color: "#8c3494", borderColor: "#e9d5ff" }}>Rocket</span>
                <span className="daraz-pay-chip" style={{ color: "#1a1f71", borderColor: "#bfdbfe" }}>VISA</span>
                <span className="daraz-pay-chip" style={{ color: "#eb001b", borderColor: "#fed7aa" }}>Mastercard</span>
                <span className="daraz-pay-chip" style={{ color: "#0e7a40", borderColor: "#bbf7d0" }}>SSLCommerz</span>
              </div>
            </div>

            <div>
              <div className="daraz-footer-subhead">Verified &amp; Secured By</div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "12px", fontWeight: 700, color: "#0e7a40" }}>
                <ShieldCheck size={18} />
                <span>PCI-DSS 256-Bit SSL · 64-District Express Delivery</span>
              </div>
            </div>
          </div>
        </div>

        {/* Tier 3: Clean Bottom Copyright Bar */}
        <div className="daraz-footer-bottom">
          <div className="container daraz-footer-bottom-inner">
            <span>© {new Date().getFullYear()} GigaMart BD. All Rights Reserved.</span>
            <span>Dhaka ৳70 · Sub-Dhaka ৳100 · Outside Dhaka ৳130</span>
          </div>
        </div>
      </footer>

      {/* Smooth Back-to-Top Floating Button */}
      <button
        type="button"
        className={`scroll-top-fab ${showScrollTop ? "visible" : ""}`}
        aria-label="Back to top"
        title="Back to top"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      >
        <ArrowUp size={18} />
      </button>

      {/* Desktop WhatsApp Support FAB */}
      <a
        href="https://wa.me/8801870699677?text=Hello%20GigaMart%20BD%2C%20I%20would%20like%20to%20order."
        target="_blank"
        rel="noopener noreferrer"
        className="whatsapp-fab"
        aria-label="Chat with GigaMart BD on WhatsApp"
      >
        <MessageCircle size={19} />
        <span>WhatsApp Help</span>
      </a>

      {/* Mobile Bottom Navigation */}
      <nav className="mobile-bottom-nav" aria-label="Mobile quick navigation">
        <button
          type="button"
          className="mobile-nav-item"
          onClick={() => setMobileDrawerOpen(true)}
        >
          <LayoutGrid size={19} />
          <span>Categories</span>
        </button>

        <Link
          href="/order-track"
          className={`mobile-nav-item ${pathname === "/order-track" ? "active" : ""}`}
        >
          <Truck size={19} />
          <span>Track</span>
        </Link>

        <Link href="/" className="mobile-home-fab" aria-label="Home">
          <Home size={22} />
        </Link>

        <Link
          href="/cart"
          className={`mobile-nav-item ${pathname === "/cart" ? "active" : ""}`}
          style={{ position: "relative" }}
        >
          <span style={{ position: "relative", display: "inline-flex" }}>
            <ShoppingCart size={19} />
            {cartCount > 0 && (
              <span
                style={{
                  position: "absolute",
                  top: "-5px",
                  right: "-8px",
                  background: "#f85606",
                  color: "#fff",
                  borderRadius: "999px",
                  fontSize: "9.5px",
                  minWidth: "15px",
                  height: "15px",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 700,
                }}
              >
                {cartCount}
              </span>
            )}
          </span>
          <span>Cart</span>
        </Link>

        <Link
          href="/login"
          className={`mobile-nav-item ${pathname === "/login" ? "active" : ""}`}
        >
          <User size={19} />
          <span>Account</span>
        </Link>
      </nav>
    </>
  );
}
