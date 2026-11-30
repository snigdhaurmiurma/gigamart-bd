"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  ShoppingCart,
  Menu,
  X,
  Truck,
  User,
  ShieldCheck,
  ChevronDown,
  ChevronRight,
  Phone,
  Trash2,
  Flame,
  Heart,
} from "lucide-react";
import { CATEGORIES, formatBDT } from "@/data/catalog";
import { useStore } from "@/context/StoreContext";

export default function Header() {
  const router = useRouter();
  const {
    products,
    cart,
    cartCount,
    cartTotal,
    wishlist,
    updateQuantity,
    removeFromCart,
    user,
    mobileDrawerOpen,
    setMobileDrawerOpen,
  } = useStore();

  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [miniCartOpen, setMiniCartOpen] = useState(false);
  const [allCatOpen, setAllCatOpen] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const cartRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
      if (cartRef.current && !cartRef.current.contains(e.target as Node)) {
        setMiniCartOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const searchMatches = searchQuery.trim().length > 0
    ? products
        .filter((p) => {
          const q = searchQuery.toLowerCase();
          return (
            p.title.toLowerCase().includes(q) ||
            p.bnTitle.toLowerCase().includes(q) ||
            p.brand.toLowerCase().includes(q) ||
            p.subcategory.toLowerCase().includes(q)
          );
        })
        .slice(0, 6)
    : [];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchOpen(false);
    const trimmed = searchQuery.trim();
    if (trimmed) {
      router.push(`/category/all?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/category/all");
    }
  };

  return (
    <>
      {/* Top Utility Strip */}
      <div className="top-strip">
        <div className="container top-strip-inner">
          <div className="top-strip-left">
            <a href="tel:+8809612444262" className="top-strip-item">
              <Phone size={13} />
              <span>Hotline: 09612-444262 (9AM – 11PM)</span>
            </a>
            <span className="coupon-highlight bn">
              কুপন কোড: GIGA10 — ১০% ইনস্ট্যান্ট ছাড়!
            </span>
          </div>
          <div className="top-strip-right">
            <Link href="/order-track" className="top-strip-item">
              <Truck size={13} />
              <span>Track Order</span>
            </Link>
            <Link href="/admin" className="top-strip-item">
              <ShieldCheck size={13} />
              <span>Admin Panel</span>
            </Link>
            <Link href="/contact" className="top-strip-item">
              <span>Contact Us</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Sticky Main Header */}
      <header className="site-header">
        <div className="container">
          <div className="header-main">
            {/* Brand + Mobile Menu Button */}
            <div className="header-brand-wrap">
              <button
                type="button"
                id="mobile-drawer-open-btn"
                className="mobile-menu-btn"
                aria-label="Open categories menu"
                onClick={() => setMobileDrawerOpen(true)}
              >
                <Menu size={22} />
              </button>
              <Link href="/" className="brand-logo" aria-label="GigaMart BD Home">
                <img
                  src="/images/gigamart-logo.png"
                  alt="GigaMart — Smart Shopping || Fast & Easy"
                  className="brand-logo-img"
                  width={175}
                  height={64}
                />
              </Link>
            </div>

            {/* Live Instant Search */}
            <div className="header-search-wrap" ref={searchRef}>
              <form onSubmit={handleSearchSubmit} className="header-search-form">
                <input
                  id="header-live-search"
                  type="text"
                  value={searchQuery}
                  onFocus={() => setSearchOpen(true)}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setSearchOpen(true);
                  }}
                  placeholder="পণ্য খুঁজুন... (যেমন: ACI Oil, Walton, Bata, Honey, Radhuni)"
                  className="header-search-input bn"
                  aria-label="Search products"
                />
                <button type="submit" className="header-search-btn" aria-label="Search">
                  <Search size={17} />
                  <span>Search</span>
                </button>
              </form>

              {searchOpen && searchQuery.trim().length > 0 && (
                <div className="search-dropdown" role="listbox">
                  {searchMatches.length === 0 ? (
                    <div style={{ padding: "16px", textAlign: "center", color: "#6b7280", fontSize: "13.5px" }}>
                      কোনো পণ্য পাওয়া যায়নি — অন্য নাম দিয়ে চেষ্টা করুন।
                    </div>
                  ) : (
                    <>
                      {searchMatches.map((item) => (
                        <Link
                          key={item.id}
                          href={`/product/${item.slug}`}
                          className="search-dropdown-item"
                          onClick={() => setSearchOpen(false)}
                        >
                          <img
                            src={item.image}
                            alt={item.title}
                            className="search-dropdown-thumb"
                          />
                          <div className="search-dropdown-meta">
                            <div className="search-dropdown-title">{item.title}</div>
                            <div className="search-dropdown-sub bn">
                              {item.brand} · {item.bnTitle}
                            </div>
                          </div>
                          <div className="search-dropdown-price">
                            {formatBDT(item.price)}
                          </div>
                        </Link>
                      ))}
                      <button
                        type="button"
                        onClick={handleSearchSubmit}
                        style={{
                          width: "100%",
                          padding: "10px",
                          background: "#fafafa",
                          border: "none",
                          color: "#f44e20",
                          fontWeight: 700,
                          fontSize: "13px",
                          cursor: "pointer",
                        }}
                      >
                        সব ফলাফল দেখুন ({searchQuery}) →
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Right Actions: Wishlist, Track, Account & Mini-Cart */}
            <div className="header-actions">
              <Link href="/wishlist" className="header-action-link hide-mobile" aria-label="Wishlist">
                <span style={{ position: "relative", display: "inline-flex" }}>
                  <Heart size={17} />
                  {wishlist.length > 0 && (
                    <span className="cart-badge" style={{ background: "#0e7a40" }}>
                      {wishlist.length}
                    </span>
                  )}
                </span>
                <span>Wishlist</span>
              </Link>
              <Link href="/order-track" className="header-action-link hide-mobile">
                <Truck size={17} />
                <span>Track</span>
              </Link>
              <Link href="/login" className="header-action-link hide-mobile">
                <User size={17} />
                <span>{user ? user.name.split(" ")[0] : "Account"}</span>
              </Link>

              {/* Hover/Click Mini-Cart */}
              <div
                className="minicart-wrapper"
                ref={cartRef}
                onMouseEnter={() => setMiniCartOpen(true)}
                onMouseLeave={() => setMiniCartOpen(false)}
              >
                <button
                  type="button"
                  id="header-minicart-btn"
                  className="minicart-trigger"
                  onClick={() => setMiniCartOpen((prev) => !prev)}
                  aria-label="Open shopping cart"
                >
                  <span className="minicart-icon-box">
                    <ShoppingCart size={20} />
                    <span className="cart-badge">{cartCount}</span>
                  </span>
                  <span className="minicart-summary-text">
                    <span className="minicart-total-label bn">সর্বমোট</span>
                    <span className="minicart-total-val">{formatBDT(cartTotal)}</span>
                  </span>
                </button>

                {miniCartOpen && (
                  <div className="minicart-popover">
                    <div className="minicart-header">
                      <span className="bn">শপিং কার্ট ({cartCount} টি পণ্য)</span>
                      <button
                        type="button"
                        onClick={() => setMiniCartOpen(false)}
                        style={{ border: "none", background: "transparent", cursor: "pointer", color: "#6b7280" }}
                        aria-label="Close mini cart"
                      >
                        <X size={16} />
                      </button>
                    </div>

                    {cart.length === 0 ? (
                      <div style={{ padding: "26px 16px", textAlign: "center", color: "#6b7280", fontSize: "13.5px" }} className="bn">
                        আপনার কার্ট এখনো খালি। শপিং শুরু করুন!
                      </div>
                    ) : (
                      <>
                        <div className="minicart-items">
                          {cart.map((item) => (
                            <div key={`${item.productId}-${item.variant}`} className="minicart-item">
                              <img src={item.image} alt={item.title} className="minicart-item-img" />
                              <div className="minicart-item-info">
                                <Link
                                  href={`/product/${item.slug}`}
                                  className="minicart-item-title"
                                  onClick={() => setMiniCartOpen(false)}
                                >
                                  {item.title}
                                </Link>
                                <div className="minicart-item-variant">{item.variant}</div>
                                <div className="minicart-qty-row">
                                  <div className="qty-mini">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        updateQuantity(item.productId, item.variant, item.quantity - 1)
                                      }
                                    >
                                      -
                                    </button>
                                    <span>{item.quantity}</span>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        updateQuantity(item.productId, item.variant, item.quantity + 1)
                                      }
                                    >
                                      +
                                    </button>
                                  </div>
                                  <strong style={{ color: "#f44e20", fontSize: "13px" }}>
                                    {formatBDT(item.price * item.quantity)}
                                  </strong>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => removeFromCart(item.productId, item.variant)}
                                aria-label="Remove item"
                                style={{
                                  border: "none",
                                  background: "transparent",
                                  color: "#9ca3af",
                                  cursor: "pointer",
                                }}
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                          ))}
                        </div>
                        <div className="minicart-footer">
                          <div className="minicart-subtotal-row">
                            <span className="bn">সর্বমোট:</span>
                            <span className="amount">{formatBDT(cartTotal)}</span>
                          </div>
                          <div style={{ display: "grid", gridTemplateColumns: "1fr 1.3fr", gap: "8px" }}>
                            <Link
                              href="/cart"
                              className="btn-outline"
                              onClick={() => setMiniCartOpen(false)}
                            >
                              View Cart
                            </Link>
                            <Link
                              href="/checkout"
                              className="btn-primary bn"
                              onClick={() => setMiniCartOpen(false)}
                            >
                              অর্ডার করুন →
                            </Link>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Orange-Red Brand Nav Bar with Green ALL CATEGORIES Menu */}
        <nav className="nav-bar" aria-label="Primary navigation">
          <div className="container nav-bar-inner">
            <div
              className="all-categories-wrap"
              onMouseEnter={() => setAllCatOpen(true)}
              onMouseLeave={() => setAllCatOpen(false)}
            >
              <button
                type="button"
                id="all-categories-btn"
                className="all-categories-btn"
                onClick={() => setAllCatOpen((prev) => !prev)}
              >
                <span style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
                  <Menu size={17} />
                  ALL CATEGORIES
                </span>
                <ChevronDown size={16} />
              </button>

              {allCatOpen && (
                <div className="all-categories-dropdown">
                  {CATEGORIES.map((cat) => (
                    <Link
                      key={cat.slug}
                      href={`/category/${cat.slug}`}
                      className="cat-sidebar-link"
                      onClick={() => setAllCatOpen(false)}
                    >
                      <span className="cat-sidebar-left">
                        <span className="cat-dot" style={{ background: cat.accentColor }} />
                        <span>{cat.name}</span>
                      </span>
                      <ChevronRight size={14} color="#9ca3af" />
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <div className="nav-links">
              <Link href="/" className="nav-link-item">
                Home
              </Link>
              <Link href="/category/all" className="nav-link-item">
                All Products
              </Link>
              <Link href="/category/all?deals=1" className="nav-link-item">
                <Flame size={15} />
                Hot Deals
                <span className="nav-hot-pill">LIVE</span>
              </Link>
              <Link href="/category/grocery-cooking" className="nav-link-item">
                Grocery
              </Link>
              <Link href="/category/home-appliances" className="nav-link-item">
                Walton Appliances
              </Link>
              <Link href="/category/computers-tech" className="nav-link-item">
                Gigabyte PC
              </Link>
              <Link href="/category/footwear-fashion" className="nav-link-item">
                Bata Footwear
              </Link>
              <Link href="/order-track" className="nav-link-item">
                Track Order
              </Link>
              <Link href="/admin" className="nav-link-item">
                Admin
              </Link>
            </div>
          </div>
        </nav>
      </header>

      {/* Mobile Slide-Out Category Drawer */}
      {mobileDrawerOpen && (
        <>
          <div
            className="drawer-backdrop"
            onClick={() => setMobileDrawerOpen(false)}
          />
          <aside className="mobile-drawer" aria-label="Mobile category menu">
            <div className="mobile-drawer-header">
              <span>ALL CATEGORIES · GigaMart BD</span>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                style={{ background: "transparent", border: "none", color: "#fff", cursor: "pointer" }}
                aria-label="Close drawer"
              >
                <X size={20} />
              </button>
            </div>
            <div className="mobile-drawer-body">
              {CATEGORIES.map((cat) => (
                <Link
                  key={cat.slug}
                  href={`/category/${cat.slug}`}
                  className="cat-sidebar-link"
                  onClick={() => setMobileDrawerOpen(false)}
                >
                  <span className="cat-sidebar-left">
                    <span className="cat-dot" style={{ background: cat.accentColor }} />
                    <span>
                      {cat.name}
                      <div className="bn" style={{ fontSize: "11px", color: "#6b7280" }}>
                        {cat.bnName}
                      </div>
                    </span>
                  </span>
                  <ChevronRight size={15} color="#9ca3af" />
                </Link>
              ))}
              <div style={{ borderTop: "1px solid #e5e7eb", margin: "10px 0", padding: "10px 14px", display: "flex", flexDirection: "column", gap: "10px" }}>
                <Link href="/order-track" onClick={() => setMobileDrawerOpen(false)} style={{ fontWeight: 600, fontSize: "13.5px" }}>
                  Track Your Order
                </Link>
                <Link href="/admin" onClick={() => setMobileDrawerOpen(false)} style={{ fontWeight: 600, fontSize: "13.5px" }}>
                  Admin Dashboard
                </Link>
                <Link href="/login" onClick={() => setMobileDrawerOpen(false)} style={{ fontWeight: 600, fontSize: "13.5px" }}>
                  {user ? `My Account (${user.name})` : "Sign In / Register"}
                </Link>
                <Link href="/contact" onClick={() => setMobileDrawerOpen(false)} style={{ fontWeight: 600, fontSize: "13.5px" }}>
                  Contact Support
                </Link>
              </div>
            </div>
          </aside>
        </>
      )}
    </>
  );
}
