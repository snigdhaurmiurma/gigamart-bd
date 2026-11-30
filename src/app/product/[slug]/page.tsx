"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  Star,
  ShoppingCart,
  Truck,
  ShieldCheck,
  RotateCcw,
  CheckCircle2,
  Phone,
} from "lucide-react";
import { CATEGORIES, formatBDT } from "@/data/catalog";
import { useStore } from "@/context/StoreContext";
import ProductCard from "@/components/ProductCard";

export default function ProductDetailPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const { products, addToCart } = useStore();

  const product = products.find((p) => p.slug === params?.slug);
  const [chosenVariant, setChosenVariant] = useState<string>("");
  const [quantity, setQuantity] = useState<number>(1);

  if (!product) {
    return (
      <div className="container" style={{ padding: "60px 16px", textAlign: "center" }}>
        <h1>Product Not Found</h1>
        <p style={{ color: "#6b7280", marginBottom: "20px" }}>
          This product may have been removed or moved.
        </p>
        <Link href="/category/all" className="btn-primary">
          Browse All Products
        </Link>
      </div>
    );
  }

  const selectedVariant =
    chosenVariant && product.variants.includes(chosenVariant)
      ? chosenVariant
      : product.variants[0] || "Standard";

  const category = CATEGORIES.find((c) => c.slug === product.categorySlug);
  const related = products
    .filter((p) => p.categorySlug === product.categorySlug && p.id !== product.id)
    .slice(0, 4);

  const savings = Math.max(0, product.oldPrice - product.price);

  const handleOrderNow = () => {
    addToCart(product, selectedVariant, quantity);
    router.push("/checkout");
  };

  return (
    <div className="container" style={{ paddingBottom: "36px" }}>
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span>/</span>
        {category && (
          <>
            <Link href={`/category/${category.slug}`}>{category.name}</Link>
            <span>/</span>
          </>
        )}
        <span style={{ color: "#111827", fontWeight: 600 }}>{product.title}</span>
      </nav>

      {/* Main Product Detail Card */}
      <div className="pdp-card">
        <div className="pdp-gallery">
          {product.discountPercent > 0 && (
            <span className="discount-badge" style={{ fontSize: "13px", padding: "5px 11px" }}>
              -{product.discountPercent}% OFF
            </span>
          )}
          <img src={product.image} alt={product.title} />
        </div>

        <div>
          <span className="pdp-brand">
            {product.brand} · {product.subcategory}
          </span>
          <h1 className="pdp-title">{product.title}</h1>
          <p className="pdp-bn-title bn">{product.bnTitle}</p>

          <div style={{ display: "flex", alignItems: "center", gap: "14px", flexWrap: "wrap", fontSize: "13.5px" }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: "5px", fontWeight: 700 }}>
              <Star size={16} fill="#f59e0b" color="#f59e0b" />
              {product.rating.toFixed(1)}
              <span style={{ color: "#6b7280", fontWeight: 500 }}>
                ({product.reviews} Reviews)
              </span>
            </span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: "5px", color: "#0e7a40", fontWeight: 600 }}>
              <CheckCircle2 size={16} />
              In Stock ({product.stock} available)
            </span>
          </div>

          <div className="pdp-price-box">
            <span className="pdp-price-now">{formatBDT(product.price)}</span>
            {product.oldPrice > product.price && (
              <span className="pdp-price-old">{formatBDT(product.oldPrice)}</span>
            )}
            {savings > 0 && (
              <span className="pdp-save-pill">Save {formatBDT(savings)}</span>
            )}
          </div>

          {/* Variants Selector */}
          {product.variants.length > 0 && (
            <div style={{ marginBottom: "18px" }}>
              <div style={{ fontSize: "13.5px", fontWeight: 700, color: "#374151" }}>
                Select Variant / Size: <span style={{ color: "#f44e20" }}>{selectedVariant}</span>
              </div>
              <div className="variant-pills">
                {product.variants.map((variant) => (
                  <button
                    key={variant}
                    type="button"
                    className={`variant-pill ${selectedVariant === variant ? "active" : ""}`}
                    onClick={() => setChosenVariant(variant)}
                  >
                    {variant}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity + Order Now + Add to Cart */}
          <div className="pdp-buy-row">
            <div className="qty-stepper" aria-label="Quantity selector">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
              >
                -
              </button>
              <span>{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>

            <button
              type="button"
              id="pdp-order-now-btn"
              className="btn-primary bn"
              style={{ flex: "1", minWidth: "170px", padding: "12px 24px", fontSize: "15.5px" }}
              onClick={handleOrderNow}
            >
              অর্ডার করুন (Order Now)
            </button>

            <button
              type="button"
              id="pdp-add-cart-btn"
              className="btn-green bn"
              style={{ padding: "12px 20px", fontSize: "14.5px" }}
              onClick={() => addToCart(product, selectedVariant, quantity)}
            >
              <ShoppingCart size={18} />
              কার্টে যোগ করুন
            </button>
          </div>

          {/* Hotline Quick Order Banner */}
          <div
            style={{
              background: "#f0fdf4",
              border: "1px dashed #0e7a40",
              borderRadius: "8px",
              padding: "10px 14px",
              marginBottom: "18px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: "8px",
              fontSize: "13px",
            }}
          >
            <span className="bn" style={{ fontWeight: 600, color: "#065f46" }}>
              ফোনে অর্ডার করতে কল করুন: <strong>09612-444262</strong>
            </span>
            <a
              href="tel:+8809612444262"
              style={{ display: "inline-flex", alignItems: "center", gap: "5px", color: "#0e7a40", fontWeight: 700 }}
            >
              <Phone size={14} /> Call Now
            </a>
          </div>

          {/* Delivery Info Summary */}
          <div className="pdp-delivery-info">
            <div style={{ display: "flex", gap: "8px", alignItems: "flex-start" }}>
              <Truck size={18} color="#f44e20" style={{ flexShrink: 0 }} />
              <div>
                <strong>Fast Delivery</strong>
                <div style={{ color: "#6b7280" }}>Dhaka ৳70 · Sub ৳100 · BD ৳130</div>
              </div>
            </div>
            <div style={{ display: "flex", gap: "8px", alignItems: "flex-start" }}>
              <ShieldCheck size={18} color="#0e7a40" style={{ flexShrink: 0 }} />
              <div>
                <strong>100% Authentic</strong>
                <div style={{ color: "#6b7280" }}>Verified {product.brand} Stock</div>
              </div>
            </div>
            <div style={{ display: "flex", gap: "8px", alignItems: "flex-start" }}>
              <RotateCcw size={18} color="#f44e20" style={{ flexShrink: 0 }} />
              <div>
                <strong>7-Day Return</strong>
                <div style={{ color: "#6b7280" }}>Cash on Delivery Supported</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Product Description & Specifications Table */}
      <div className="panel-card" style={{ marginBottom: "28px" }}>
        <h2>Product Overview & Specifications</h2>
        <p style={{ color: "#374151", fontSize: "14.5px", margin: "0 0 8px" }}>
          {product.description}
        </p>
        <p className="bn" style={{ color: "#4b5563", fontSize: "14.5px", margin: "0 0 18px" }}>
          {product.bnDescription}
        </p>

        <table className="specs-table">
          <tbody>
            {product.specs.map((row) => (
              <tr key={row.label}>
                <th>{row.label}</th>
                <td>{row.value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="category-row-card">
          <div className="section-header-bar">
            <div className="section-title-wrap">
              <h2 className="section-title">Related Products</h2>
              <span className="section-bn bn">একই ক্যাটাগরির আরও পণ্য</span>
            </div>
          </div>
          <div className="product-grid">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
