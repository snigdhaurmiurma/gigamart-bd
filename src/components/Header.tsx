"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  ShoppingCart,
  Menu,
  X,
  ChevronRight,
  Trash2,
  Heart,
  User,
  Package,
  Ticket,
  LogOut,
  ChevronDown,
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
    logoutUser,
    openAuthModal,
    mobileDrawerOpen,
    setMobileDrawerOpen,
  } = useStore();

  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [miniCartOpen, setMiniCartOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const cartRef = useRef<HTMLDivElement>(null);
  const accountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
      if (cartRef.current && !cartRef.current.contains(e.target as Node)) {
        setMiniCartOpen(false);
      }
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setAccountMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const searchMatches =
    searchQuery.trim().length > 0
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
          .slice(0, 7)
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
      {/* Daraz-Style Sticky Header with Big Unmodified Official Logo */}
      <header className="daraz-header">
        {/* Slim Upper Utility Strip */}
        <div className="daraz-top-bar">
          <div className="container daraz-top-bar-inner">
            <Link href="/category/all?deals=1">SAVE MORE · USE CODE GIGA10</Link>
            <Link href="/admin">SELLER / ADMIN</Link>
            <Link href="/contact">HELP &amp; SUPPORT</Link>
            <Link href="/order-track">TRACK MY ORDER</Link>
            {user ? (
              <Link href="/login">
                {user.name.split(" ")[0].toUpperCase()}&apos;S ACCOUNT
              </Link>
            ) : (
              <>
                <button
                  type="button"
                  className="top-bar-auth-btn"
                  onClick={() => openAuthModal("login")}
                >
                  LOGIN
                </button>
                <button
                  type="button"
                  className="top-bar-auth-btn"
                  onClick={() => openAuthModal("signup")}
                >
                  SIGN UP
                </button>
              </>
            )}
          </div>
        </div>

        {/* Main Daraz Orange Search & Logo Bar */}
        <div className="container">
          <div className="daraz-main-bar">
            <div className="header-brand-wrap">
              <button
                type="button"
                id="mobile-drawer-open-btn"
                className="daraz-mobile-menu-btn"
                aria-label="Open categories menu"
                onClick={() => setMobileDrawerOpen(true)}
              >
                <Menu size={20} />
              </button>
              <Link href="/" className="brand-logo" aria-label="GigaMart BD Home">
                <img
                  src="/images/gigamart-logo.png"
                  alt="GigaMart — Smart Shopping || Fast & Easy"
                  className="daraz-logo-img"
                  width={175}
                  height={64}
                />
              </Link>
            </div>

            {/* Signature Daraz White Search Box with Soft Peach Icon Button */}
            <div className="daraz-search-wrap" ref={searchRef}>
              <form onSubmit={handleSearchSubmit} className="daraz-search-form">
                <input
                  id="header-live-search"
                  type="text"
                  value={searchQuery}
                  onFocus={() => setSearchOpen(true)}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setSearchOpen(true);
                  }}
                  placeholder="Search in GigaMart (e.g. ACI Oil, Walton, Bata, Honey, Gigabyte...)"
                  className="daraz-search-input"
                  aria-label="Search in GigaMart"
                />
                <button
                  type="submit"
                  className="daraz-search-btn"
                  aria-label="Search"
                >
                  <Search size={20} strokeWidth={2.2} />
                </button>
              </form>

              {searchOpen && searchQuery.trim().length > 0 && (
                <div className="search-dropdown" role="listbox">
                  {searchMatches.length === 0 ? (
                    <div style={{ padding: "16px", textAlign: "center", color: "#6b7280", fontSize: "13px" }}>
                      No products matched &ldquo;{searchQuery}&rdquo;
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
                          padding: "9px",
                          background: "#fafafa",
                          border: "none",
                          color: "#f85606",
                          fontWeight: 700,
                          fontSize: "12.5px",
                          cursor: "pointer",
                        }}
                      >
                        See all results for &ldquo;{searchQuery}&rdquo; →
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Right Icons: Account Dropdown + Wishlist + Cart Icon with Mini-Cart Popover */}
            <div className="daraz-right-icons">
              <div
                className="account-menu-wrap hide-mobile"
                ref={accountRef}
              >
                {user ? (
                  <button
                    type="button"
                    className="header-account-pill"
                    onClick={() => setAccountMenuOpen((v) => !v)}
                    aria-expanded={accountMenuOpen}
                  >
                    <span className="header-account-avatar">
                      {user.name[0]?.toUpperCase() || "G"}
                    </span>
                    <span className="header-account-name">
                      {user.name.split(" ")[0]}
                    </span>
                    <ChevronDown size={14} />
                  </button>
                ) : (
                  <button
                    type="button"
                    className="header-login-pill"
                    onClick={() => openAuthModal("login")}
                  >
                    <User size={16} />
                    <span>Login</span>
                  </button>
                )}

                {user && accountMenuOpen && (
                  <div className="account-dropdown-popover">
                    <div className="account-dropdown-head">
                      <strong>{user.name}</strong>
                      <span>{user.phone}</span>
                    </div>
                    <Link
                      href="/login"
                      className="account-dropdown-item"
                      onClick={() => setAccountMenuOpen(false)}
                    >
                      <User size={14} /> Manage My Account
                    </Link>
                    <Link
                      href="/login?tab=orders"
                      className="account-dropdown-item"
                      onClick={() => setAccountMenuOpen(false)}
                    >
                      <Package size={14} /> My Orders
                    </Link>
                    <Link
                      href="/login?tab=wishlist"
                      className="account-dropdown-item"
                      onClick={() => setAccountMenuOpen(false)}
                    >
                      <Heart size={14} /> My Wishlist ({wishlist.length})
                    </Link>
                    <Link
                      href="/login?tab=vouchers"
                      className="account-dropdown-item"
                      onClick={() => setAccountMenuOpen(false)}
                    >
                      <Ticket size={14} /> My Vouchers
                    </Link>
                    <button
                      type="button"
                      className="account-dropdown-item logout"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        logoutUser();
                      }}
                    >
                      <LogOut size={14} /> Sign Out
                    </button>
                  </div>
                )}
              </div>

              <Link
                href="/wishlist"
                className="daraz-icon-btn hide-mobile"
                aria-label="Wishlist"
                title="My Wishlist"
              >
                <Heart size={23} />
                {wishlist.length > 0 && (
                  <span className="daraz-badge">{wishlist.length}</span>
                )}
              </Link>

              <div
                className="minicart-wrapper"
                ref={cartRef}
                onMouseEnter={() => setMiniCartOpen(true)}
                onMouseLeave={() => setMiniCartOpen(false)}
              >
                <button
                  type="button"
                  id="header-minicart-btn"
                  className="daraz-icon-btn"
                  onClick={() => setMiniCartOpen((prev) => !prev)}
                  aria-label="Open shopping cart"
                  title="Shopping Cart"
                >
                  <ShoppingCart size={25} />
                  {cartCount > 0 && (
                    <span className="daraz-badge">{cartCount}</span>
                  )}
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
                        <X size={15} />
                      </button>
                    </div>

                    {cart.length === 0 ? (
                      <div style={{ padding: "24px 14px", textAlign: "center", color: "#6b7280", fontSize: "13px" }} className="bn">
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
                                  <strong style={{ color: "#f85606", fontSize: "13px" }}>
                                    {formatBDT(item.price * item.quantity)}
                                  </strong>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => removeFromCart(item.productId, item.variant)}
                                aria-label="Remove item"
                                style={{ border: "none", background: "transparent", color: "#9ca3af", cursor: "pointer" }}
                              >
                                <Trash2 size={14} />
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
                              চেকআউট →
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
      </header>

      {/* Mobile Slide-Out Category Drawer */}
      {mobileDrawerOpen && (
        <>
          <div className="drawer-backdrop" onClick={() => setMobileDrawerOpen(false)} />
          <aside className="mobile-drawer" aria-label="Mobile category menu">
            <div className="mobile-drawer-header" style={{ background: "#f85606" }}>
              <span>CATEGORIES · GIGAMART BD</span>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                style={{ background: "transparent", border: "none", color: "#fff", cursor: "pointer" }}
                aria-label="Close drawer"
              >
                <X size={19} />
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
                  <ChevronRight size={14} color="#9ca3af" />
                </Link>
              ))}
              <div style={{ borderTop: "1px solid #e5e7eb", margin: "8px 0", padding: "10px 14px", display: "flex", flexDirection: "column", gap: "10px", fontSize: "13px", fontWeight: 600 }}>
                <Link href="/cart" onClick={() => setMobileDrawerOpen(false)}>Shopping Cart ({cartCount})</Link>
                <Link href="/wishlist" onClick={() => setMobileDrawerOpen(false)}>Wishlist ({wishlist.length})</Link>
                <Link href="/order-track" onClick={() => setMobileDrawerOpen(false)}>Track My Order</Link>
                <Link href="/admin" onClick={() => setMobileDrawerOpen(false)}>Seller / Admin Panel</Link>
                <Link href="/login" onClick={() => setMobileDrawerOpen(false)}>
                  {user ? `My Account (${user.name})` : "Login / Sign Up"}
                </Link>
                <Link href="/contact" onClick={() => setMobileDrawerOpen(false)}>Help &amp; Support</Link>
              </div>
            </div>
          </aside>
        </>
      )}
    </>
  );
}
