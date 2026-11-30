# GigaMart BD — Next.js E-Commerce Storefront

A complete, production-ready Bangladeshi e-commerce storefront built with **Next.js App Router**, **TypeScript**, and **Vanilla CSS**, designed to match the visual identity and full shopping experience of **GigaMart BD**.

## Highlights

- **Theme & Layout**: `#f44e20` orange-red brand navigation & CTAs, `#0e7a40` green `ALL CATEGORIES` menu, `#000000` Footer V2 with orange gradient accent line, `Poppins` + `Hind Siliguri` Bangla-English typography, desktop WhatsApp FAB, and mobile bottom navigation with floating center Home button.
- **Sticky Header & Live Search**: Instant search dropdown with thumbnails and Taka (`৳`) prices, Track Order link, hover/click Mini-Cart (`সর্বমোট` + `অর্ডার করুন`), and mobile slide-out category drawer.
- **Hero, Hot Deals & 10 Category Showcases**: Left desktop category sidebar with hover subcategory flyouts, 3 studio promo banners, 10-category quick icon strip, live countdown Hot Deal timer, 10 full 5-column category product rows with 50 studio product visuals, and 12 Bangladeshi brands (*Ruchi, ACI Pure, Radhuni, Bata, Symphony, Pran, Meril, Gigabyte, Walton, Teer, Jiver Sadh, Akij Essential*).
- **Complete Shopping Flow**:
  - Category & Search Catalog (`/category/[slug]`) with brand, subcategory, price range, and sort filters.
  - Product Detail (`/product/[slug]`) with variant selector, quantity stepper, `অর্ডার করুন`, specs table, and related products.
  - Bangla-English Checkout (`/checkout`) with `শিপিং এবং বিলিং তথ্য`, Inside Dhaka (`৳70`) / Sub-Dhaka (`৳100`) / Outside Dhaka (`৳130`), Cash on Delivery / bKash / Nagad, and working coupon code **`GIGA10`** (10% OFF).
  - Order Tracking (`/order-track`) — test with demo ID **`GM-2026-1001`** or any newly placed order.
  - Live Admin Dashboard (`/admin`) — revenue KPIs, live order status updates, and instant product add/delete synced across the storefront via `StoreContext`.
  - Customer Account (`/login`), Contact Support (`/contact`), and Policy Pages (`/page/[slug]`).

## Local Development

```bash
npm install
npm run dev
```

## Deploy to Vercel

1. Go to [vercel.com/new](https://vercel.com/new) and import `snigdhaurmiurma/gigamart-bd`.
2. Keep the default Next.js build settings (no environment variables required).
3. Click **Deploy**.
