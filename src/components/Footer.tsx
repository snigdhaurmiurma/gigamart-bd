"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  MapPin,
  Phone,
  Mail,
  MessageCircle,
  Home,
  LayoutGrid,
  ShoppingCart,
  User,
  Truck,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";

export default function Footer() {
  const pathname = usePathname();
  const { cartCount, setMobileDrawerOpen } = useStore();

  return (
    <>
      {/* Footer V2 (#000000 with orange gradient top accent line) */}
      <footer className="site-footer">
        <div className="footer-accent-line" />
        <div className="container">
          <div className="footer-grid">
            <div>
              <div className="brand-logo" style={{ marginBottom: "14px" }}>
                <div className="brand-mark">G</div>
                <div className="brand-wordmark">
                  <span className="brand-title" style={{ color: "#fff" }}>
                    Giga<span>Mart</span>
                  </span>
                  <span className="brand-sub">Bangladesh · BD</span>
                </div>
              </div>
              <p style={{ fontSize: "13.5px", lineHeight: 1.65, color: "#9ca3af", margin: "0 0 14px" }} className="bn">
                GigaMart BD বাংলাদেশের বিশ্বস্ত অনলাইন সুপারশপ। প্রতিদিনের বাজার, খাঁটি মসলা,
                ইলেকট্রনিক্স, হোম অ্যাপ্লায়েন্স এবং ফ্যাশন পণ্য এখন এক ঠিকানায় — দ্রুত হোম ডেলিভারি।
              </p>
              <div className="payment-pills">
                <span className="payment-pill">Cash on Delivery</span>
                <span className="payment-pill" style={{ color: "#f472b6" }}>bKash</span>
                <span className="payment-pill" style={{ color: "#fb923c" }}>Nagad</span>
                <span className="payment-pill">SSLCommerz</span>
              </div>
            </div>

            <div>
              <h3 className="footer-heading">Quick Categories</h3>
              <ul className="footer-links">
                <li><Link href="/category/grocery-cooking">Grocery & Cooking</Link></li>
                <li><Link href="/category/spices-masala">Spices & Masala</Link></li>
                <li><Link href="/category/snacks-beverages">Snacks & Beverages</Link></li>
                <li><Link href="/category/home-appliances">Walton Appliances</Link></li>
                <li><Link href="/category/computers-tech">Gigabyte PC & Gaming</Link></li>
                <li><Link href="/category/footwear-fashion">Bata Footwear</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="footer-heading">Customer Care</h3>
              <ul className="footer-links">
                <li><Link href="/order-track">Track Your Order</Link></li>
                <li><Link href="/page/about-us">About GigaMart BD</Link></li>
                <li><Link href="/page/delivery-policy">Shipping & Delivery</Link></li>
                <li><Link href="/page/return-policy">Return & Refund Policy</Link></li>
                <li><Link href="/page/privacy-policy">Privacy Policy</Link></li>
                <li><Link href="/page/terms-conditions">Terms & Conditions</Link></li>
                <li><Link href="/page/faq">FAQ</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="footer-heading">Contact Dhaka HQ</h3>
              <ul className="footer-links">
                <li style={{ display: "flex", gap: "8px", alignItems: "flex-start" }}>
                  <MapPin size={16} color="#f44e20" style={{ flexShrink: 0, marginTop: "3px" }} />
                  <span>House 24, Road 11, Banani, Dhaka-1213, Bangladesh</span>
                </li>
                <li style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                  <Phone size={16} color="#f44e20" style={{ flexShrink: 0 }} />
                  <a href="tel:+8809612444262">+880 9612-444262</a>
                </li>
                <li style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                  <Mail size={16} color="#f44e20" style={{ flexShrink: 0 }} />
                  <a href="mailto:support@gigamartbd.com">support@gigamartbd.com</a>
                </li>
              </ul>
              <div style={{ marginTop: "16px", display: "flex", gap: "10px" }}>
                <Link href="/contact" className="btn-primary" style={{ padding: "8px 14px", fontSize: "12.5px" }}>
                  Contact Support
                </Link>
                <Link href="/admin" className="btn-green" style={{ padding: "8px 14px", fontSize: "12.5px" }}>
                  Admin Portal
                </Link>
              </div>
            </div>
          </div>

          <div className="footer-bottom">
            <span>© {new Date().getFullYear()} GigaMart BD. All Rights Reserved.</span>
            <span>Dhaka ৳70 · Sub-Dhaka ৳100 · Outside Dhaka ৳130</span>
          </div>
        </div>
      </footer>

      {/* Desktop WhatsApp FAB */}
      <a
        href="https://wa.me/8801711000000?text=Hello%20GigaMart%20BD%2C%20I%20would%20like%20to%20order."
        target="_blank"
        rel="noopener noreferrer"
        className="whatsapp-fab"
        aria-label="Chat with GigaMart BD on WhatsApp"
      >
        <MessageCircle size={20} />
        <span>WhatsApp Support</span>
      </a>

      {/* Mobile Bottom Navigation with Floating Center Home Button */}
      <nav className="mobile-bottom-nav" aria-label="Mobile quick navigation">
        <button
          type="button"
          className="mobile-nav-item"
          onClick={() => setMobileDrawerOpen(true)}
        >
          <LayoutGrid size={20} />
          <span>Categories</span>
        </button>

        <Link
          href="/order-track"
          className={`mobile-nav-item ${pathname === "/order-track" ? "active" : ""}`}
        >
          <Truck size={20} />
          <span>Track</span>
        </Link>

        <Link href="/" className="mobile-home-fab" aria-label="Home">
          <Home size={24} />
        </Link>

        <Link
          href="/checkout"
          className={`mobile-nav-item ${pathname === "/checkout" ? "active" : ""}`}
          style={{ position: "relative" }}
        >
          <span style={{ position: "relative", display: "inline-flex" }}>
            <ShoppingCart size={20} />
            {cartCount > 0 && (
              <span
                style={{
                  position: "absolute",
                  top: "-6px",
                  right: "-8px",
                  background: "#f44e20",
                  color: "#fff",
                  borderRadius: "999px",
                  fontSize: "10px",
                  minWidth: "16px",
                  height: "16px",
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
          <User size={20} />
          <span>Account</span>
        </Link>
      </nav>
    </>
  );
}
