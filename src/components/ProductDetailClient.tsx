"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Star,
  ShoppingCart,
  Truck,
  ShieldCheck,
  RotateCcw,
  CheckCircle2,
  Phone,
  Heart,
  MessageSquarePlus,
  Share2,
} from "lucide-react";
import { Product, formatBDT } from "@/data/catalog";
import { useStore } from "@/context/StoreContext";
import ProductCard from "@/components/ProductCard";

export default function ProductDetailClient({
  slug,
  initialProduct,
}: {
  slug: string;
  initialProduct: Product | null;
}) {
  const router = useRouter();
  const {
    categories,
    products,
    addToCart,
    toggleWishlist,
    isWishlisted,
    getProductReviews,
    addProductReview,
    user,
    showToast,
  } = useStore();

  const decodedSlug = decodeURIComponent(slug || "").toLowerCase();
  const storeMatch =
    products.find(
      (p) =>
        p.slug.toLowerCase() === decodedSlug ||
        p.id.toLowerCase() === decodedSlug
    ) || null;

  const [fetchedProduct, setFetchedProduct] = useState<Product | null>(
    initialProduct
  );
  const [loadingRemote, setLoadingRemote] = useState(
    !initialProduct && !storeMatch
  );

  useEffect(() => {
    let active = true;
    if (initialProduct || storeMatch || !slug) return;
    fetch(`/api/products?slug=${encodeURIComponent(slug)}`, {
      cache: "no-store",
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!active) return;
        setFetchedProduct(data?.ok && data.product ? data.product : null);
      })
      .catch(() => {
        if (active) setFetchedProduct(null);
      })
      .finally(() => {
        if (active) setLoadingRemote(false);
      });
    return () => {
      active = false;
    };
  }, [slug, initialProduct, storeMatch]);

  const product = storeMatch || fetchedProduct || initialProduct;

  const [chosenVariant, setChosenVariant] = useState<string>("");
  const [chosenColor, setChosenColor] = useState<string>("");
  const [activePhoto, setActivePhoto] = useState<string>("");
  const [quantity, setQuantity] = useState<number>(1);
  const [reviewAuthor, setReviewAuthor] = useState(user?.name || "");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");

  if (loadingRemote) {
    return (
      <div
        className="container"
        style={{ padding: "60px 16px", textAlign: "center", color: "#6b7280" }}
      >
        Loading product details...
      </div>
    );
  }

  if (!product) {
    return (
      <div
        className="container"
        style={{ padding: "60px 16px", textAlign: "center" }}
      >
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

  const allPhotos = Array.from(
    new Set([product.image, ...(product.gallery || [])].filter(Boolean))
  );
  const displayedPhoto =
    activePhoto && allPhotos.includes(activePhoto)
      ? activePhoto
      : product.image;

  const selectedVariant =
    chosenVariant && product.variants.includes(chosenVariant)
      ? chosenVariant
      : product.variants[0] || "Standard";

  const productColors = product.colors || [];
  const selectedColor =
    chosenColor && productColors.some((c) => c.name === chosenColor)
      ? chosenColor
      : productColors[0]?.name || "";

  const finalCartVariant = selectedColor
    ? `${selectedColor} · ${selectedVariant}`
    : selectedVariant;

  const category = categories.find((c) => c.slug === product.categorySlug);
  const related = products
    .filter(
      (p) => p.categorySlug === product.categorySlug && p.id !== product.id
    )
    .slice(0, 5);
  const productReviews = getProductReviews(product.id);
  const wishlisted = isWishlisted(product.id);
  const outOfStock = product.stock <= 0;
  const savings = Math.max(0, product.oldPrice - product.price);

  const handleOrderNow = () => {
    if (outOfStock) return;
    const added = addToCart(product, finalCartVariant, quantity, {
      goToCheckout: true,
    });
    if (added) {
      router.push("/checkout");
    }
  };

  const handleShareProduct = async () => {
    const shareUrl = `${window.location.origin}/product/${encodeURIComponent(
      product.slug
    )}`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: `${product.title} — ${formatBDT(product.price)} | GigaMart BD`,
          text: `${product.title} (${formatBDT(product.price)}) on GigaMart BD`,
          url: shareUrl,
        });
        return;
      }
      await navigator.clipboard.writeText(shareUrl);
      showToast("Product link copied! Share it anywhere.");
    } catch {
      try {
        await navigator.clipboard.writeText(shareUrl);
        showToast("Product link copied!");
      } catch {
        showToast(shareUrl);
      }
    }
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewComment.trim()) return;
    void addProductReview(
      product.id,
      reviewAuthor || "Customer",
      reviewRating,
      reviewComment
    );
    setReviewComment("");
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
        <span style={{ color: "#111827", fontWeight: 600 }}>
          {product.title}
        </span>
      </nav>

      {/* Main Product Detail Card */}
      <div className="pdp-card">
        <div>
          <div className="pdp-gallery">
            {product.discountPercent > 0 && (
              <span
                className="discount-badge"
                style={{ fontSize: "12px", padding: "4px 10px" }}
              >
                -{product.discountPercent}% OFF
              </span>
            )}
            <img src={displayedPhoto} alt={product.title} />
          </div>
          {allPhotos.length > 1 && (
            <div className="pdp-thumb-strip">
              {allPhotos.map((src, idx) => (
                <button
                  key={`${src}-${idx}`}
                  type="button"
                  className={`pdp-thumb-btn ${
                    displayedPhoto === src ? "active" : ""
                  }`}
                  onClick={() => setActivePhoto(src)}
                  aria-label={`View image ${idx + 1}`}
                >
                  <img src={src} alt={`${product.title} view ${idx + 1}`} />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "8px",
              flexWrap: "wrap",
            }}
          >
            <span className="pdp-brand">
              {product.brand === "No Brand"
                ? "No Brand (Generic)"
                : product.brand}{" "}
              · {product.subcategory}
            </span>
            <button
              type="button"
              className="btn-outline"
              style={{ padding: "5px 10px", fontSize: "12px" }}
              onClick={handleShareProduct}
            >
              <Share2 size={13} /> Share Product Link
            </button>
          </div>
          <h1 className="pdp-title">{product.title}</h1>
          <p className="pdp-bn-title bn">{product.bnTitle}</p>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "14px",
              flexWrap: "wrap",
              fontSize: "13px",
            }}
          >
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "5px",
                fontWeight: 700,
              }}
            >
              <Star size={15} fill="#f59e0b" color="#f59e0b" />
              {product.rating.toFixed(1)}
              <span style={{ color: "#6b7280", fontWeight: 500 }}>
                ({product.reviews} Ratings)
              </span>
            </span>
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "5px",
                color: outOfStock ? "#dc2626" : "#0e7a40",
                fontWeight: 600,
              }}
            >
              <CheckCircle2 size={15} />
              {outOfStock
                ? "Out of Stock"
                : `In Stock (${product.stock} available)`}
            </span>
          </div>

          <div className="pdp-price-box">
            <span className="pdp-price-now">{formatBDT(product.price)}</span>
            {product.oldPrice > product.price && (
              <span className="pdp-price-old">
                {formatBDT(product.oldPrice)}
              </span>
            )}
            {savings > 0 && (
              <span className="pdp-save-pill">Save {formatBDT(savings)}</span>
            )}
          </div>

          {/* Color Variants Swatch Selector */}
          {productColors.length > 0 && (
            <div style={{ marginBottom: "14px" }}>
              <div
                style={{
                  fontSize: "13px",
                  fontWeight: 700,
                  color: "#374151",
                  marginBottom: "7px",
                }}
              >
                Color Family:{" "}
                <span style={{ color: "#f85606" }}>{selectedColor}</span>
              </div>
              <div className="color-swatch-row">
                {productColors.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    className={`color-swatch-btn ${
                      selectedColor === c.name ? "active" : ""
                    }`}
                    onClick={() => setChosenColor(c.name)}
                  >
                    <span
                      className="color-swatch-dot"
                      style={{ background: c.hex }}
                      aria-hidden="true"
                    />
                    <span>{c.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Variants Selector */}
          {product.variants.length > 0 && (
            <div style={{ marginBottom: "16px" }}>
              <div
                style={{
                  fontSize: "13px",
                  fontWeight: 700,
                  color: "#374151",
                }}
              >
                Select Variant / Size:{" "}
                <span style={{ color: "#f44e20" }}>{selectedVariant}</span>
              </div>
              <div className="variant-pills">
                {product.variants.map((variant) => (
                  <button
                    key={variant}
                    type="button"
                    className={`variant-pill ${
                      selectedVariant === variant ? "active" : ""
                    }`}
                    onClick={() => setChosenVariant(variant)}
                  >
                    {variant}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity + Order Now + Add to Cart + Wishlist */}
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
                onClick={() =>
                  setQuantity((q) =>
                    Math.min(Math.max(1, product.stock), q + 1)
                  )
                }
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>

            <button
              type="button"
              id="pdp-order-now-btn"
              disabled={outOfStock}
              className="btn-primary bn"
              style={{
                flex: "1",
                minWidth: "160px",
                padding: "10px 20px",
                fontSize: "14.5px",
              }}
              onClick={handleOrderNow}
            >
              {outOfStock ? "স্টক আউট" : "অর্ডার করুন (Order Now)"}
            </button>

            <button
              type="button"
              id="pdp-add-cart-btn"
              disabled={outOfStock}
              className="btn-green bn"
              style={{ padding: "10px 18px", fontSize: "13.5px" }}
              onClick={() => addToCart(product, finalCartVariant, quantity)}
            >
              <ShoppingCart size={16} />
              কার্টে যোগ করুন
            </button>

            <button
              type="button"
              className="btn-outline"
              aria-label="Save to wishlist"
              onClick={() => toggleWishlist(product.id)}
              style={{
                padding: "9px 12px",
                color: wishlisted ? "#e11d48" : undefined,
                borderColor: wishlisted ? "#fda4af" : undefined,
              }}
            >
              <Heart size={17} fill={wishlisted ? "#e11d48" : "none"} />
            </button>
          </div>

          <div
            style={{
              background: "#f0fdf4",
              border: "1px dashed #0e7a40",
              borderRadius: "7px",
              padding: "9px 12px",
              marginBottom: "14px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: "8px",
              fontSize: "12.5px",
            }}
          >
            <span className="bn" style={{ fontWeight: 600, color: "#065f46" }}>
              ফোনে অর্ডার করতে কল করুন: <strong>+88- 01870-699677</strong> · bKash,
              Nagad, Card &amp; COD Available
            </span>
            <a
              href="tel:+8801870699677"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "4px",
                color: "#0e7a40",
                fontWeight: 700,
              }}
            >
              <Phone size={13} /> Call Now
            </a>
          </div>

          <div className="pdp-delivery-info">
            <div style={{ display: "flex", gap: "8px", alignItems: "flex-start" }}>
              <Truck size={17} color="#f44e20" style={{ flexShrink: 0 }} />
              <div>
                <strong>Fast Delivery</strong>
                <div style={{ color: "#6b7280" }}>
                  Dhaka ৳70 · Sub ৳100 · BD ৳130
                </div>
              </div>
            </div>
            <div style={{ display: "flex", gap: "8px", alignItems: "flex-start" }}>
              <ShieldCheck size={17} color="#0e7a40" style={{ flexShrink: 0 }} />
              <div>
                <strong>100% Authentic</strong>
                <div style={{ color: "#6b7280" }}>
                  Verified {product.brand} Stock
                </div>
              </div>
            </div>
            <div style={{ display: "flex", gap: "8px", alignItems: "flex-start" }}>
              <RotateCcw size={17} color="#f44e20" style={{ flexShrink: 0 }} />
              <div>
                <strong>7-Day Return</strong>
                <div style={{ color: "#6b7280" }}>Instant Replacement</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Product Description & Specifications Table */}
      <div className="panel-card" style={{ marginBottom: "20px" }}>
        <h2>Product Overview &amp; Specifications</h2>
        <p style={{ color: "#374151", fontSize: "13.8px", margin: "0 0 6px" }}>
          {product.description}
        </p>
        <p
          className="bn"
          style={{ color: "#4b5563", fontSize: "13.8px", margin: "0 0 14px" }}
        >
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

      {/* Interactive Customer Reviews & Rating Submission */}
      <div className="panel-card" style={{ marginBottom: "24px" }}>
        <h2>
          <MessageSquarePlus size={18} color="#f44e20" />
          Customer Reviews &amp; Ratings ({productReviews.length} written ·{" "}
          {product.rating.toFixed(1)}★)
        </h2>

        <div className="checkout-grid" style={{ marginBottom: 0 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {productReviews.length === 0 ? (
              <p
                className="bn"
                style={{ color: "#6b7280", fontSize: "13.5px", margin: 0 }}
              >
                এই পণ্যটির এখনো কোনো লিখিত রিভিউ নেই। প্রথম রিভিউটি আপনিই লিখুন!
              </p>
            ) : (
              productReviews.map((rev) => (
                <div
                  key={rev.id}
                  style={{
                    border: "1px solid #e5e7eb",
                    borderRadius: "8px",
                    padding: "12px 14px",
                    background: "#fafafa",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: "4px",
                    }}
                  >
                    <strong style={{ fontSize: "13.5px" }}>
                      {rev.author}{" "}
                      {rev.verifiedPurchase && (
                        <span
                          style={{
                            fontSize: "10.5px",
                            color: "#0e7a40",
                            fontWeight: 700,
                          }}
                        >
                          ✓ Verified
                        </span>
                      )}
                    </strong>
                    <span style={{ display: "inline-flex", gap: "2px" }}>
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          size={12}
                          fill={i < rev.rating ? "#f59e0b" : "none"}
                          color="#f59e0b"
                        />
                      ))}
                    </span>
                  </div>
                  <p
                    className="bn"
                    style={{ margin: 0, fontSize: "13px", color: "#374151" }}
                  >
                    {rev.comment}
                  </p>
                </div>
              ))
            )}
          </div>

          <form
            onSubmit={handleSubmitReview}
            style={{
              background: "#f9fafb",
              border: "1px solid #e5e7eb",
              borderRadius: "8px",
              padding: "14px",
            }}
          >
            <h3 style={{ margin: "0 0 10px", fontSize: "14.5px" }}>
              Write a Review
            </h3>
            <div className="form-group">
              <label>Your Rating</label>
              <div style={{ display: "flex", gap: "6px" }}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setReviewRating(star)}
                    style={{
                      border: "none",
                      background: "transparent",
                      cursor: "pointer",
                      padding: "2px",
                    }}
                    aria-label={`Rate ${star} stars`}
                  >
                    <Star
                      size={22}
                      fill={star <= reviewRating ? "#f59e0b" : "none"}
                      color="#f59e0b"
                    />
                  </button>
                ))}
              </div>
            </div>
            <div className="form-group">
              <label htmlFor="rev-name">Your Name</label>
              <input
                id="rev-name"
                type="text"
                required
                className="input-field"
                placeholder="e.g. Arif Hossain"
                value={reviewAuthor}
                onChange={(e) => setReviewAuthor(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label htmlFor="rev-comment">Review Comment</label>
              <textarea
                id="rev-comment"
                rows={3}
                required
                className="input-field bn"
                placeholder="Share your experience with this product..."
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
              />
            </div>
            <button type="submit" className="btn-primary">
              Submit Review
            </button>
          </form>
        </div>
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
