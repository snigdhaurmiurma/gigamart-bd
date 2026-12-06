"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { SlidersHorizontal, RotateCcw } from "lucide-react";
import { BRANDS } from "@/data/catalog";
import { useStore } from "@/context/StoreContext";
import ProductCard from "@/components/ProductCard";

function CategoryCatalogContent() {
  const params = useParams<{ slug: string }>();
  const searchParams = useSearchParams();

  const slug = params?.slug || "all";
  const queryParam = searchParams.get("q") || "";
  const brandParam = searchParams.get("brand") || "";
  const subParam = searchParams.get("sub") || "";
  const dealsOnly = searchParams.get("deals") === "1";

  return (
    <CategoryCatalogInner
      key={`${slug}|${queryParam}|${brandParam}|${subParam}|${dealsOnly}`}
      slug={slug}
      queryParam={queryParam}
      brandParam={brandParam}
      subParam={subParam}
      dealsOnly={dealsOnly}
    />
  );
}

function CategoryCatalogInner({
  slug,
  queryParam,
  brandParam,
  subParam,
  dealsOnly,
}: {
  slug: string;
  queryParam: string;
  brandParam: string;
  subParam: string;
  dealsOnly: boolean;
}) {
  const { categories, products } = useStore();
  const activeCategory = categories.find((c) => c.slug === slug);

  const [selectedBrands, setSelectedBrands] = useState<string[]>(
    brandParam ? [brandParam] : []
  );
  const [selectedSub, setSelectedSub] = useState<string>(subParam);
  const [minPrice, setMinPrice] = useState<string>("");
  const [maxPrice, setMaxPrice] = useState<string>("");
  const [sortBy, setSortBy] = useState<string>("featured");
  const [searchFilter, setSearchFilter] = useState<string>(queryParam);

  const toggleBrand = (brandName: string) => {
    setSelectedBrands((prev) =>
      prev.includes(brandName)
        ? prev.filter((b) => b !== brandName)
        : [...prev, brandName]
    );
  };

  const resetFilters = () => {
    setSelectedBrands([]);
    setSelectedSub("");
    setMinPrice("");
    setMaxPrice("");
    setSearchFilter("");
    setSortBy("featured");
  };

  const subcategoriesForView = useMemo(() => {
    if (activeCategory) {
      const merged = new Set<string>(activeCategory.subcategories);
      products
        .filter((p) => p.categorySlug === activeCategory.slug)
        .forEach((p) => merged.add(p.subcategory));
      return Array.from(merged);
    }
    const allSubs = new Set<string>();
    products.forEach((p) => allSubs.add(p.subcategory));
    return Array.from(allSubs);
  }, [activeCategory, products]);

  // Include official brands + "No Brand" + any custom brands added via Admin
  const availableBrands = useMemo(() => {
    const names = new Set<string>(BRANDS.map((b) => b.name));
    names.add("No Brand");
    products.forEach((p) => {
      if (p.brand) names.add(p.brand);
    });
    return Array.from(names);
  }, [products]);

  const categoryBaseProducts = useMemo(
    () =>
      products.filter((p) => {
        if (slug !== "all" && p.categorySlug !== slug) return false;
        if (dealsOnly && !p.isHotDeal) return false;
        return true;
      }),
    [products, slug, dealsOnly]
  );

  const filteredProducts = useMemo(() => {
    const min = minPrice ? Number(minPrice) : 0;
    const max = maxPrice ? Number(maxPrice) : Number.POSITIVE_INFINITY;
    const q = searchFilter.trim().toLowerCase();

    const list = categoryBaseProducts.filter((p) => {
      if (selectedBrands.length > 0 && !selectedBrands.includes(p.brand)) return false;
      if (selectedSub && p.subcategory !== selectedSub) return false;
      if (p.price < min || p.price > max) return false;
      if (
        q &&
        !(
          p.title.toLowerCase().includes(q) ||
          p.bnTitle.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.subcategory.toLowerCase().includes(q)
        )
      ) {
        return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sortBy === "price-asc") sorted.sort((a, b) => a.price - b.price);
    else if (sortBy === "price-desc") sorted.sort((a, b) => b.price - a.price);
    else if (sortBy === "discount") sorted.sort((a, b) => b.discountPercent - a.discountPercent);
    else if (sortBy === "rating") sorted.sort((a, b) => b.rating - a.rating);
    return sorted;
  }, [categoryBaseProducts, selectedBrands, selectedSub, minPrice, maxPrice, searchFilter, sortBy]);

  const pageHeading = activeCategory
    ? activeCategory.name
    : dealsOnly
    ? "Hot Deals & Flash Offers"
    : brandParam
    ? `${brandParam} Store`
    : searchFilter
    ? `Search: "${searchFilter}"`
    : "All Products Catalog";

  return (
    <div className="container">
      {/* Breadcrumb */}
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span>/</span>
        <Link href="/category/all">Catalog</Link>
        {activeCategory && (
          <>
            <span>/</span>
            <span style={{ color: "#111827", fontWeight: 600 }}>{activeCategory.name}</span>
          </>
        )}
        {selectedSub && (
          <>
            <span>/</span>
            <span style={{ color: "#f85606", fontWeight: 600 }}>{selectedSub}</span>
          </>
        )}
      </nav>

      <div className="catalog-layout">
        {/* Sidebar Filters */}
        <aside className="filter-panel" aria-label="Product filters">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid #e5e7eb", paddingBottom: "12px" }}>
            <strong style={{ display: "inline-flex", alignItems: "center", gap: "7px", fontSize: "15px" }}>
              <SlidersHorizontal size={16} color="#f44e20" />
              Filters
            </strong>
            <button
              type="button"
              onClick={resetFilters}
              style={{
                border: "none",
                background: "transparent",
                color: "#f44e20",
                fontSize: "12.5px",
                fontWeight: 700,
                display: "inline-flex",
                alignItems: "center",
                gap: "4px",
                cursor: "pointer",
              }}
            >
              <RotateCcw size={13} />
              Reset
            </button>
          </div>

          {/* Keyword Refine */}
          <div className="filter-group">
            <h3>Search in Catalog</h3>
            <input
              type="text"
              className="input-field bn"
              placeholder="Filter by name..."
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
            />
          </div>

          {/* Categories Switcher */}
          <div className="filter-group">
            <h3>Categories</h3>
            <div className="filter-check-list">
              <Link
                href="/category/all"
                style={{
                  fontSize: "13px",
                  fontWeight: slug === "all" ? 700 : 500,
                  color: slug === "all" ? "#f44e20" : "#374151",
                }}
              >
                All Categories ({products.length})
              </Link>
              {categories.map((cat) => (
                <Link
                  key={cat.slug}
                  href={`/category/${cat.slug}`}
                  style={{
                    fontSize: "13px",
                    fontWeight: slug === cat.slug ? 700 : 500,
                    color: slug === cat.slug ? "#f44e20" : "#374151",
                  }}
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>

          {/* Subcategories */}
          <div className="filter-group">
            <h3>Subcategory</h3>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
              <button
                type="button"
                className={`variant-pill ${selectedSub === "" ? "active" : ""}`}
                style={{ padding: "5px 10px", fontSize: "12px" }}
                onClick={() => setSelectedSub("")}
              >
                All
              </button>
              {subcategoriesForView.map((sub) => (
                <button
                  key={sub}
                  type="button"
                  className={`variant-pill ${selectedSub === sub ? "active" : ""}`}
                  style={{ padding: "5px 10px", fontSize: "12px" }}
                  onClick={() => setSelectedSub(selectedSub === sub ? "" : sub)}
                >
                  {sub}
                </button>
              ))}
            </div>
          </div>

          {/* Brand Checkboxes (Includes Official Brands + No Brand + Custom Brands) */}
          <div className="filter-group">
            <h3>Brand</h3>
            <div className="filter-check-list">
              {availableBrands.map((brandName) => (
                <label key={brandName} className="filter-check-label">
                  <input
                    type="checkbox"
                    checked={selectedBrands.includes(brandName)}
                    onChange={() => toggleBrand(brandName)}
                  />
                  <span>{brandName === "No Brand" ? "No Brand (Generic)" : brandName}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Price Range */}
          <div className="filter-group">
            <h3>Price Range (৳)</h3>
            <div className="price-inputs">
              <input
                type="number"
                className="input-field"
                placeholder="Min ৳"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
              />
              <input
                type="number"
                className="input-field"
                placeholder="Max ৳"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
              />
            </div>
          </div>
        </aside>

        {/* Main Product Grid */}
        <div>
          <div className="catalog-toolbar">
            <div>
              <h1>{pageHeading}</h1>
              <p className="bn">
                {activeCategory ? `${activeCategory.bnName} · ` : ""}
                Showing <strong>{filteredProducts.length}</strong> products
              </p>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <label htmlFor="catalog-sort" style={{ fontSize: "13px", fontWeight: 600, color: "#4b5563" }}>
                Sort by:
              </label>
              <select
                id="catalog-sort"
                className="input-field"
                style={{ width: "auto" }}
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="featured">Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="discount">Biggest Discount</option>
                <option value="rating">Top Rated</option>
              </select>
            </div>
          </div>

          {/* Daraz-Style Top Subcategory Quick Filter Strip */}
          {subcategoriesForView.length > 0 && (
            <div className="daraz-jfy-tabs" style={{ marginBottom: "14px" }}>
              <button
                type="button"
                className={`daraz-jfy-tab ${selectedSub === "" ? "active" : ""}`}
                onClick={() => setSelectedSub("")}
              >
                All Subcategories ({categoryBaseProducts.length})
              </button>
              {subcategoriesForView.map((sub) => {
                const cnt = categoryBaseProducts.filter((p) => p.subcategory === sub).length;
                return (
                  <button
                    key={sub}
                    type="button"
                    className={`daraz-jfy-tab ${selectedSub === sub ? "active" : ""}`}
                    onClick={() => setSelectedSub(selectedSub === sub ? "" : sub)}
                  >
                    {sub} {cnt > 0 ? `(${cnt})` : ""}
                  </button>
                );
              })}
            </div>
          )}

          {filteredProducts.length === 0 ? (
            <div className="panel-card" style={{ textAlign: "center", padding: "48px 20px" }}>
              <h2 style={{ justifyContent: "center" }}>No products matched your filters</h2>
              <p className="bn" style={{ color: "#6b7280", marginBottom: "18px" }}>
                ফিল্টার পরিবর্তন করুন অথবা সব পণ্য দেখতে নিচের বাটনে ক্লিক করুন।
              </p>
              <button type="button" className="btn-primary" onClick={resetFilters}>
                Clear All Filters
              </button>
            </div>
          ) : (
            <div className="product-grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(195px, 1fr))" }}>
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function CategoryPage() {
  return (
    <Suspense
      fallback={
        <div className="container" style={{ padding: "40px 16px" }}>
          Loading catalog...
        </div>
      }
    >
      <CategoryCatalogContent />
    </Suspense>
  );
}
