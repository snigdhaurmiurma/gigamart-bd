"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { BRANDS, getCategoryImage } from "@/data/catalog";
import { useStore } from "@/context/StoreContext";
import HeroSection from "@/components/HeroSection";
import HotDealTimer from "@/components/HotDealTimer";
import ProductCard from "@/components/ProductCard";

export default function HomePage() {
  const { categories, products } = useStore();
  const [selectedJustForYouCat, setSelectedJustForYouCat] = useState<string>("all");
  const [visibleCount, setVisibleCount] = useState<number>(18);

  const justForYouPool =
    selectedJustForYouCat === "all"
      ? products
      : products.filter((p) => p.categorySlug === selectedJustForYouCat);

  const displayedProducts = justForYouPool.slice(0, visibleCount);
  const hasMore = visibleCount < justForYouPool.length;

  return (
    <div style={{ paddingBottom: "24px" }}>
      {/* 1. Daraz 3-Column Hero + 6-Channel Strip */}
      <HeroSection />

      {/* 2. Daraz Flash Sale (6-Column Row + Orange Countdown) */}
      <HotDealTimer />

      {/* 3. Daraz Signature "Categories" Hairline 5x2 Grid */}
      <section className="daraz-section" aria-label="Categories">
        <div className="container">
          <h2 className="daraz-section-heading">Categories</h2>
          <div className="daraz-categories-grid">
            {categories.map((cat) => {
              const sample = products.find((p) => p.categorySlug === cat.slug);
              return (
                <Link
                  key={cat.slug}
                  href={`/category/${cat.slug}`}
                  className="daraz-cat-tile"
                >
                  <div className="daraz-cat-thumb">
                    <img
                      src={cat.image || getCategoryImage(cat.slug, sample?.image)}
                      alt={cat.name}
                      loading="lazy"
                    />
                  </div>
                  <div className="daraz-cat-name">{cat.name}</div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. DarazMall Style "GigaMart Mall" — 12 Official Bangladeshi Brands */}
      <section className="daraz-section" aria-label="GigaMart Mall Official Brands">
        <div className="container">
          <div className="daraz-section-row">
            <h2 className="daraz-section-heading" style={{ margin: 0 }}>
              GigaMart Mall
            </h2>
            <Link href="/category/all" className="daraz-shop-more-link">
              SHOP MORE <ChevronRight size={15} />
            </Link>
          </div>

          <div className="daraz-mall-grid">
            {BRANDS.map((brand) => {
              const brandSample = products.find((p) => p.brand === brand.name);
              return (
                <Link
                  key={brand.slug}
                  href={`/category/all?brand=${encodeURIComponent(brand.name)}`}
                  className="daraz-mall-card"
                >
                  <div className="daraz-mall-top" style={{ background: brand.bg }}>
                    <img
                      src={brandSample?.image || "/images/products/aci-pure-soyabean-oil-5l.jpg"}
                      alt={brand.name}
                      loading="lazy"
                    />
                  </div>
                  <div className="daraz-mall-logo-pill" style={{ color: brand.color }}>
                    {brand.name}
                  </div>
                  <div className="daraz-mall-bottom">
                    <div className="daraz-mall-brand">{brand.name}</div>
                    <div className="daraz-mall-sub">{brand.tagline}</div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Daraz Signature "Just For You" 6-Column Feed + Category Tabs + LOAD MORE */}
      <section className="daraz-section" aria-label="Just For You">
        <div className="container">
          <div className="daraz-section-row" style={{ marginBottom: "10px" }}>
            <h2 className="daraz-section-heading" style={{ margin: 0 }}>
              Just For You
            </h2>
          </div>

          {/* Interactive Category Filter Pills */}
          <div className="daraz-jfy-tabs" role="tablist">
            <button
              type="button"
              className={`daraz-jfy-tab ${selectedJustForYouCat === "all" ? "active" : ""}`}
              onClick={() => {
                setSelectedJustForYouCat("all");
                setVisibleCount(18);
              }}
            >
              All ({products.length})
            </button>
            {categories.map((cat) => (
              <button
                key={cat.slug}
                type="button"
                className={`daraz-jfy-tab ${selectedJustForYouCat === cat.slug ? "active" : ""}`}
                onClick={() => {
                  setSelectedJustForYouCat(cat.slug);
                  setVisibleCount(18);
                }}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <div className="daraz-grid-6">
            {displayedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {hasMore && (
            <div style={{ textAlign: "center", marginTop: "22px" }}>
              <button
                type="button"
                className="daraz-load-more-btn"
                onClick={() => setVisibleCount((prev) => prev + 18)}
              >
                LOAD MORE
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
