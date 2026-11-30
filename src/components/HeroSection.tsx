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
} from "lucide-react";
import { CATEGORIES, HERO_SLIDES } from "@/data/catalog";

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
          {/* Desktop Left Category Sidebar with Hover Subcategory Flyouts */}
          <aside className="category-sidebar" aria-label="Product categories">
            {CATEGORIES.map((cat) => (
              <div key={cat.slug} className="cat-sidebar-item">
                <Link href={`/category/${cat.slug}`} className="cat-sidebar-link">
                  <span className="cat-sidebar-left">
                    <span className="cat-dot" style={{ background: cat.accentColor }} />
                    <span>{cat.name}</span>
                  </span>
                  <ChevronRight size={14} color="#9ca3af" />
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
                          <ChevronRight size={13} />
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <div style={{ marginTop: "12px", paddingTop: "10px", borderTop: "1px solid #f3f4f6" }}>
                    <Link
                      href={`/category/${cat.slug}`}
                      style={{ fontSize: "12.5px", fontWeight: 700, color: "#f44e20" }}
                    >
                      Explore all in {cat.name} →
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </aside>

          {/* Right: 3 Studio Hero Banners + Trust Strip */}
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
                  <Link
                    href="/category/all"
                    className="btn-green"
                    style={{ fontSize: "13.5px" }}
                  >
                    Browse All 33+ Items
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
                <ChevronLeft size={20} />
              </button>
              <button
                type="button"
                className="hero-nav-arrow next"
                aria-label="Next banner"
                onClick={() => setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length)}
              >
                <ChevronRight size={20} />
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

            {/* 4 Trust Badges */}
            <div className="trust-strip">
              <div className="trust-card">
                <div className="trust-icon">
                  <Truck size={19} />
                </div>
                <div>
                  <div className="trust-title">Express BD Delivery</div>
                  <div className="trust-sub">Dhaka ৳70 · 64 Districts</div>
                </div>
              </div>
              <div className="trust-card">
                <div className="trust-icon" style={{ background: "#eaf7f0", color: "#0e7a40" }}>
                  <ShieldCheck size={19} />
                </div>
                <div>
                  <div className="trust-title">100% Authentic Brands</div>
                  <div className="trust-sub">Official Brand Warranty</div>
                </div>
              </div>
              <div className="trust-card">
                <div className="trust-icon">
                  <CreditCard size={19} />
                </div>
                <div>
                  <div className="trust-title">COD, bKash & Nagad</div>
                  <div className="trust-sub">Safe & Easy Payments</div>
                </div>
              </div>
              <div className="trust-card">
                <div className="trust-icon" style={{ background: "#eaf7f0", color: "#0e7a40" }}>
                  <RotateCcw size={19} />
                </div>
                <div>
                  <div className="trust-title">7-Day Easy Return</div>
                  <div className="trust-sub">Hassle-Free Replacement</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
