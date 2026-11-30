# GigaMart BD — Full-Featured Next.js E-Commerce Storefront

A complete, Daraz/Alibaba-style Bangladeshi e-commerce web application built with **Next.js App Router**, **TypeScript**, **Next.js API Routes**, and **Vanilla CSS**.

## Complete Workable Features

- **Universal E-Commerce Layout & Official Branding**: Official transparent GigaMart logo (light header & dark `#000000` Footer V2), `#f44e20` orange-red brand navigation & CTAs, `#0e7a40` green `ALL CATEGORIES` menu, `Poppins` + `Hind Siliguri` Bangla-English typography, desktop WhatsApp FAB, and mobile bottom navigation.
- **Sticky Header, Live Search, Wishlist & Mini-Cart**: Instant product search dropdown, Wishlist heart counter (`/wishlist`), Track Order, Account Center, and hover/click Mini-Cart with direct `/cart` and `/checkout` actions.
- **Hero, Quick Categories, Hot Deals & 50-Product Catalog**: 240px desktop category sidebar with hover subcategory flyouts, 3 promo banners, 10-category quick icon strip, live countdown Hot Deals, 10 full 5-column category rows (50 products), and 12 Bangladeshi brands (*Ruchi, ACI Pure, Radhuni, Bata, Symphony, Pran, Meril, Gigabyte, Walton, Teer, Jiver Sadh, Akij Essential*).
- **Daraz / Alibaba Interactive Shopping Tools**:
  - **Quick View Modal** on every product card (variants, stock check, quantity, Order Now / Add to Cart / Wishlist).
  - **Dedicated Cart (`/cart`) & Wishlist (`/wishlist`)** pages with live MRP savings and 3 promo coupons (**`GIGA10`**, **`WELCOME100`**, **`FREESHIP`**).
  - **Customer Reviews & Ratings** submission on every product detail page (`/product/[slug]`).
  - **Live Inventory Deduction & Self-Service Order Cancellation** (restores stock automatically).
- **Workable Payment Gateways (`/api/payments/initiate` & `/api/payments/verify`)**:
  - **bKash**, **Nagad**, and **Rocket (DBBL)** interactive mobile gateway modals (11-digit BD number -> 6-digit OTP -> PIN -> verified `TrxID`).
  - **Visa / Mastercard (SSLCommerz)** card checkout with Luhn validation, 1-click test card autofill, 3D-Secure OTP, and optional live SSLCommerz redirect via `SSLCZ_STORE_ID`, `SSLCZ_STORE_PASSWD`, and `SSLCZ_IS_LIVE`.
  - **Cash on Delivery (COD)** with Inside Dhaka (`৳70`) / Sub-Dhaka (`৳100`) / Outside Dhaka (`৳130`).
- **Official Printable Tax Invoice (`/invoice/[id]`)**: Official logo, `PAID` / `COD` badge, verified `TrxID`, and 1-click Print / Save PDF.
- **Account Center (`/login`) & Live Admin Dashboard (`/admin`)**: Customer order history, saved addresses, wishlist, plus Admin Paid/Total revenue KPIs, live order status updates, invoice links, and full Product Add / Inline Edit / Delete CRUD.

## Local Development

```bash
npm install
npm run dev
```

## Deploy to Vercel

1. Import `snigdhaurmiurma/gigamart-bd` at [vercel.com/new](https://vercel.com/new).
2. Works immediately with zero environment variables (uses built-in interactive sandbox payment gateways).
3. *(Optional)* To connect a live SSLCommerz merchant account for card payments, add `SSLCZ_STORE_ID`, `SSLCZ_STORE_PASSWD`, and `SSLCZ_IS_LIVE=true` in Vercel Project Settings → Environment Variables.
