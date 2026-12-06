"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ChevronRight,
  ChevronLeft,
  Star,
  Truck,
  Tag,
  Zap,
  ShieldCheck,
  ShoppingBasket,
  Cpu,
  Gift,
  Copy,
} from "lucide-react";
import { HERO_SLIDES } from "@/data/catalog";
import { useStore } from "@/context/StoreContext";

const DARAZ_CHANNELS = [
  { label: "GigaMart Mall", sub: "100% Authentic", href: "/category/all", color: "#e11d48", icon: <ShieldCheck size={18} /> },
  { label: "Flash Sale", sub: "Up to 21% OFF", href: "/category/all?deals=1", color: "#f85606", icon: <Zap size={18} /> },
  { label: "Free Delivery", sub: "Code: FREESHIP", href: "/checkout", color: "#0e7a40", icon: <Truck size={18} /> },
  { label: "Grocery Mart", sub: "Daily Essentials", href: "/category/grocery-cooking", color: "#16a34a", icon: <ShoppingBasket size={18} /> },
  { label: "Tech & Home", sub: "Walton · Gigabyte", href: "/category/computers-tech", color: "#2563eb", icon: <Cpu size={18} /> },
  { label: "Vouchers", sub: "10% OFF GIGA10", href: "/cart", color: "#9333ea", icon: <Gift size={18} /> },
];

export default function HeroSection() {
  const [activeSlide, setActiveSlide] = useState(0);
  const { categories, showToast } = useStore();

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const current = HERO_SLIDES[activeSlide];

  const handleCopyVoucher = () => {
    try {
      navigator.clipboard?.writeText("GIGA10");
    } catch {}
    showToast("Voucher code GIGA10 copied! Apply at checkout for 10% OFF.");
  };

  return (
    <section className="daraz-hero-section">
      <div className="container">
        {/* Authentic Daraz 3-Column Hero: Left Categories | Center Slider | Right App/Voucher Card */}
        <div className="daraz-hero-grid">
          {/* Left: White Categories Menu with Hover Subcategory Flyouts */}
          <aside className="category-sidebar" aria-label="Product categories">
            {categories.map((cat) => (
              <div key={cat.slug} className="cat-sidebar-item">
                <Link href={`/category/${cat.slug}`} className="cat-sidebar-link">
                  <span className="cat-sidebar-left">
                    <span>{cat.name}</span>
                  </span>
                  <ChevronRight size={12} color="#9ca3af" />
                </Link>

                <div className="cat-flyout">
                  <h3 className="cat-flyout-title">{cat.name}</h3>
                  <p className="cat-flyout-bn bn">{cat.bnName}</p>
                  <ul className="cat-flyout-list">
                    {cat.subcategories.map((sub) => (
                      <li key={sub}>
                        <Link href={`/category/${cat.slug}?sub=${encodeURIComponent(sub)}`}>
                          <span>{sub}</span>
                          <ChevronRight size={12} />
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <div style={{ marginTop: "8px", paddingTop: "8px", borderTop: "1px solid #f3f4f6" }}>
                    <Link
                      href={`/category/${cat.slug}`}
                      style={{ fontSize: "12px", fontWeight: 700, color: "#f85606" }}
                    >
                      Shop all {cat.name} →
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </aside>

          {/* Center: Full-Bleed Daraz Promo Slider with Smooth Cross-Fade */}
          <div className="daraz-hero-banner">
            {HERO_SLIDES.map((slide, idx) => (
              <div
                key={slide.id}
                className={`hero-slide-layer ${idx === activeSlide ? "active" : ""}`}
                aria-hidden={idx !== activeSlide}
              >
                <img
                  src={slide.image}
                  alt={slide.title}
                  className="hero-banner-img"
                />
                <div
                  className={
                    slide.theme === "dark" ? "hero-overlay-dark" : "hero-overlay-light"
                  }
                />
              </div>
            ))}

            <div
              key={current.id}
              className={`daraz-hero-content hero-content-animate ${
                current.theme === "dark" ? "hero-dark-text" : "hero-light-text"
              }`}
            >
              <span className="hero-badge">{current.badge}</span>
              <h1 className="daraz-hero-title">{current.title}</h1>
              <p className="daraz-hero-sub bn">{current.bnSubtitle}</p>
              <div className="hero-cta-row">
                <Link href={current.ctaHref} className="btn-primary bn">
                  {current.ctaText} →
                </Link>
              </div>
            </div>

            <button
              type="button"
              className="hero-nav-arrow prev"
              aria-label="Previous banner"
              onClick={() =>
                setActiveSlide((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)
              }
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              className="hero-nav-arrow next"
              aria-label="Next banner"
              onClick={() => setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length)}
            >
              <ChevronRight size={18} />
            </button>

            <div className="hero-dots" role="tablist" aria-label="Hero slides">
              {HERO_SLIDES.map((slide, idx) => (
                <button
                  key={slide.id}
                  type="button"
                  className={`hero-dot ${idx === activeSlide ? "active" : ""}`}
                  aria-label={`Slide ${idx + 1}`}
                  onClick={() => setActiveSlide(idx)}
                />
              ))}
            </div>
          </div>

          {/* Right: Daraz's Signature Orange-Gradient App / Express Voucher Sidebar Card */}
          <aside className="daraz-app-card">
            <div className="daraz-app-card-top">
              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
                <div style={{ width: "30px", height: "30px", borderRadius: "8px", background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, color: "#f85606", fontSize: "16px" }}>
                  g
                </div>
                <div>
                  <div style={{ fontSize: "12px", fontWeight: 800, lineHeight: 1.1 }}>
                    TRY GIGAMART
                  </div>
                  <div style={{ fontSize: "10px", opacity: 0.9, display: "flex", alignItems: "center", gap: "3px" }}>
                    <Star size={10} fill="#ffe135" color="#ffe135" /> 4.9 Rated Store
                  </div>
                </div>
              </div>

              <div className="daraz-app-perk-box">
                <div style={{ fontSize: "11px", fontWeight: 700, marginBottom: "6px" }}>
                  Enjoy Exclusive Perks:
                </div>
                <div className="daraz-perk-line">
                  <Truck size={13} /> Free Delivery (FREESHIP)
                </div>
                <div className="daraz-perk-line">
                  <Tag size={13} /> 10% OFF Voucher (GIGA10)
                </div>
                <div className="daraz-perk-line">
                  <ShieldCheck size={13} /> bKash, Nagad, Card &amp; COD
                </div>
              </div>
            </div>

            <div className="daraz-app-card-bottom">
              <div style={{ fontSize: "11px", color: "#6b7280", marginBottom: "6px", textAlign: "center" }}>
                Instant Checkout Coupon
              </div>
              <button
                type="button"
                onClick={handleCopyVoucher}
                className="daraz-voucher-copy-btn"
              >
                <Copy size={13} /> Collect GIGA10
              </button>
              <Link
                href="/order-track"
                style={{
                  display: "block",
                  textAlign: "center",
                  marginTop: "8px",
                  fontSize: "11.5px",
                  fontWeight: 700,
                  color: "#1a9cb7",
                }}
              >
                Track Your Parcel →
              </Link>
            </div>
          </aside>
        </div>

        {/* Daraz Signature 6-Channel Pill Bar */}
        <div className="daraz-channels-bar">
          {DARAZ_CHANNELS.map((ch) => (
            <Link key={ch.label} href={ch.href} className="daraz-channel-pill">
              <span
                className="daraz-channel-icon"
                style={{ background: `${ch.color}16`, color: ch.color }}
              >
                {ch.icon}
              </span>
              <span className="daraz-channel-text">
                <strong>{ch.label}</strong>
                <span>{ch.sub}</span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
