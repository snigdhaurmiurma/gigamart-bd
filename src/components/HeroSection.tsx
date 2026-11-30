"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ChevronRight,
  ChevronLeft,
  Truck,
  ShieldCheck,
  RotateCcw,
  CreditCard,
  ShoppingBasket,
  Flame,
  Coffee,
  Sparkles,
  Smartphone,
  Monitor,
  Refrigerator,
  Footprints,
  Leaf,
  Baby,
} from "lucide-react";
import { CATEGORIES, HERO_SLIDES } from "@/data/catalog";

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  ShoppingBasket: <ShoppingBasket size={20} />,
  Flame: <Flame size={20} />,
  Coffee: <Coffee size={20} />,
  Sparkles: <Sparkles size={20} />,
  Smartphone: <Smartphone size={20} />,
  Monitor: <Monitor size={20} />,
  Refrigerator: <Refrigerator size={20} />,
  Footprints: <Footprints size={20} />,
  Leaf: <Leaf size={20} />,
  Baby: <Baby size={20} />,
};

export default function HeroSection() {
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5500);
    return () => clearInterval(timer);
  }, []);

  const current = HERO_SLIDES[activeSlide];

  return (
    <section className="hero-section">
      <div className="container">
        <div className="hero-grid">
          {/* Desktop Left Category Sidebar (240px aligned directly under ALL CATEGORIES) */}
          <aside className="category-sidebar" aria-label="Product categories">
            {CATEGORIES.map((cat) => (
              <div key={cat.slug} className="cat-sidebar-item">
                <Link href={`/category/${cat.slug}`} className="cat-sidebar-link">
                  <span className="cat-sidebar-left">
                    <span className="cat-dot" style={{ background: cat.accentColor }} />
                    <span>{cat.name}</span>
                  </span>
                  <ChevronRight size={13} color="#9ca3af" />
                </Link>

                {/* Hover Subcategory Flyout */}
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
                  <div style={{ marginTop: "10px", paddingTop: "8px", borderTop: "1px solid #f3f4f6" }}>
                    <Link
                      href={`/category/${cat.slug}`}
                      style={{ fontSize: "12px", fontWeight: 700, color: "#f44e20" }}
                    >
                      View all {cat.name} →
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </aside>

          {/* Right: Compact Universal E-Commerce Hero Banner + Trust Strip */}
          <div className="hero-carousel-wrap">
            <div className="hero-banner">
              <img
                src={current.image}
                alt={current.title}
                className="hero-banner-img"
              />
              <div
                className={
                  current.theme === "dark" ? "hero-overlay-dark" : "hero-overlay-light"
                }
              />

              <div
                className={`hero-content ${
                  current.theme === "dark" ? "hero-dark-text" : "hero-light-text"
                }`}
              >
                <span className="hero-badge">{current.badge}</span>
                <h1 className="hero-title">{current.title}</h1>
                <p className="hero-subtitle bn">{current.bnSubtitle}</p>
                <div className="hero-cta-row">
                  <Link href={current.ctaHref} className="btn-primary bn">
                    {current.ctaText} →
                  </Link>
                  <Link href="/category/all" className="btn-green">
                    All Products (50+)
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

            {/* Compact 4-Column Trust Feature Strip */}
            <div className="trust-strip">
              <div className="trust-card">
                <div className="trust-icon">
                  <Truck size={16} />
                </div>
                <div>
                  <div className="trust-title">Fast BD Delivery</div>
                  <div className="trust-sub">Dhaka ৳70 · 64 Districts</div>
                </div>
              </div>
              <div className="trust-card">
                <div className="trust-icon" style={{ background: "#eaf7f0", color: "#0e7a40" }}>
                  <ShieldCheck size={16} />
                </div>
                <div>
                  <div className="trust-title">100% Authentic</div>
                  <div className="trust-sub">Official Brand Warranty</div>
                </div>
              </div>
              <div className="trust-card">
                <div className="trust-icon">
                  <CreditCard size={16} />
                </div>
                <div>
                  <div className="trust-title">COD, bKash & Nagad</div>
                  <div className="trust-sub">Secure Payment Options</div>
                </div>
              </div>
              <div className="trust-card">
                <div className="trust-icon" style={{ background: "#eaf7f0", color: "#0e7a40" }}>
                  <RotateCcw size={16} />
                </div>
                <div>
                  <div className="trust-title">7-Day Easy Return</div>
                  <div className="trust-sub">Hassle-Free Support</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Universal Quick Category Icon Strip (10 Categories) */}
        <div className="quick-cats-strip" aria-label="Shop by category">
          {CATEGORIES.map((cat) => (
            <Link key={cat.slug} href={`/category/${cat.slug}`} className="quick-cat-tile">
              <span
                className="quick-cat-icon"
                style={{ color: cat.accentColor, background: `${cat.accentColor}14` }}
              >
                {CATEGORY_ICONS[cat.icon] || <ShoppingBasket size={20} />}
              </span>
              <span className="quick-cat-name">{cat.name}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
