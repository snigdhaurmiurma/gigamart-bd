"use client";

import React from "react";
import Link from "next/link";
import { ChevronRight, Tag } from "lucide-react";
import { BRANDS, CATEGORIES } from "@/data/catalog";
import { useStore } from "@/context/StoreContext";
import HeroSection from "@/components/HeroSection";
import HotDealTimer from "@/components/HotDealTimer";
import ProductCard from "@/components/ProductCard";

export default function HomePage() {
  const { products } = useStore();

  return (
    <div>
      {/* Hero with Left Category Sidebar Flyouts & 3 Studio Promo Banners */}
      <HeroSection />

      {/* Live Countdown Hot Deals */}
      <HotDealTimer />

      {/* Quick Promo Strip */}
      <section className="section-block">
        <div className="container">
          <div
            style={{
              background: "linear-gradient(90deg, #0e7a40 0%, #149650 60%, #f44e20 100%)",
              borderRadius: "12px",
              padding: "16px 24px",
              color: "#fff",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "16px",
              flexWrap: "wrap",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <Tag size={22} />
              <div>
                <div style={{ fontWeight: 800, fontSize: "16px" }}>
                  Instant 10% OFF on Every Order — Use Coupon Code:{" "}
                  <span
                    style={{
                      background: "#111827",
                      color: "#ffe135",
                      padding: "2px 10px",
                      borderRadius: "6px",
                      letterSpacing: "0.06em",
                    }}
                  >
                    GIGA10
                  </span>
                </div>
                <div className="bn" style={{ fontSize: "13px", opacity: 0.92 }}>
                  ঢাকার ভেতর ডেলিভারি চার্জ মাত্র ৳৭০ · সাব-ঢাকা ৳১০০ · সারা বাংলাদেশ ৳১৩০
                </div>
              </div>
            </div>
            <Link
              href="/checkout"
              style={{
                background: "#fff",
                color: "#111827",
                padding: "9px 18px",
                borderRadius: "8px",
                fontWeight: 700,
                fontSize: "13.5px",
              }}
              className="bn"
            >
              এখনই অর্ডার করুন →
            </Link>
          </div>
        </div>
      </section>

      {/* 10 Category Product Showcase Rows */}
      {CATEGORIES.map((category) => {
        const catProducts = products.filter(
          (p) => p.categorySlug === category.slug
        );
        if (catProducts.length === 0) return null;

        return (
          <section key={category.slug} className="section-block">
            <div className="container">
              <div className="category-row-card">
                <div className="section-header-bar">
                  <div className="section-title-wrap">
                    <h2 className="section-title">{category.name}</h2>
                    <span className="section-bn bn">{category.bnName}</span>
                  </div>
                  <Link
                    href={`/category/${category.slug}`}
                    className="view-all-link"
                  >
                    <span>View All</span>
                    <ChevronRight size={15} />
                  </Link>
                </div>

                <div className="product-grid">
                  {catProducts.slice(0, 5).map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              </div>
            </div>
          </section>
        );
      })}

      {/* 12 Top Bangladeshi Brands Showcase */}
      <section className="section-block" aria-label="Shop by Bangladeshi Brands">
        <div className="container">
          <div className="category-row-card">
            <div className="section-header-bar">
              <div className="section-title-wrap">
                <h2 className="section-title">Shop by Trusted Brands</h2>
                <span className="section-bn bn">
                  বাংলাদেশের সেরা ১২টি বিশ্বস্ত ব্র্যান্ড
                </span>
              </div>
              <Link href="/category/all" className="view-all-link">
                <span>All Products</span>
                <ChevronRight size={15} />
              </Link>
            </div>

            <div className="brands-grid">
              {BRANDS.map((brand) => (
                <Link
                  key={brand.slug}
                  href={`/category/all?brand=${encodeURIComponent(brand.name)}`}
                  className="brand-card"
                  style={{ background: brand.bg }}
                >
                  <span
                    className="brand-card-name"
                    style={{ color: brand.color }}
                  >
                    {brand.name}
                  </span>
                  <span className="brand-card-tag">{brand.tagline}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
