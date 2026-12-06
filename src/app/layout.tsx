import type { Metadata } from "next";
import { Poppins, Hind_Siliguri } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/context/StoreContext";
import StorefrontChrome from "@/components/StorefrontChrome";
import {
  dbGetCategories,
  dbGetProducts,
  dbGetReviews,
  dbHealth,
} from "@/lib/db";
import { CATEGORIES, INITIAL_PRODUCTS, INITIAL_REVIEWS } from "@/data/catalog";

export const dynamic = "force-dynamic";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-poppins",
  display: "swap",
});

const hindSiliguri = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-hind-siliguri",
  display: "swap",
});

export const metadata: Metadata = {
  title: "GigaMart BD | Online Shopping in Bangladesh — Grocery, Electronics & Fashion",
  description:
    "Shop 100% authentic Bangladeshi groceries, spices, electronics, Walton home appliances, Gigabyte gaming gear, Bata footwear, and organic honey with fast delivery across Bangladesh.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let initialCategories = CATEGORIES;
  let initialProducts = INITIAL_PRODUCTS;
  let initialReviews = INITIAL_REVIEWS;
  let initialDbHealth = null;

  try {
    const [cats, prods, revs, health] = await Promise.all([
      dbGetCategories(),
      dbGetProducts(),
      dbGetReviews(),
      dbHealth(),
    ]);
    if (cats.length > 0) initialCategories = cats;
    if (prods.length > 0) initialProducts = prods;
    initialReviews = revs;
    initialDbHealth = health;
  } catch (err) {
    console.error("RootLayout DB preload fallback:", err);
  }

  return (
    <html lang="en" className={`${poppins.variable} ${hindSiliguri.variable}`}>
      <body>
        <StoreProvider
          initialCategories={initialCategories}
          initialProducts={initialProducts}
          initialReviews={initialReviews}
          initialDbHealth={initialDbHealth}
        >
          <StorefrontChrome>{children}</StorefrontChrome>
        </StoreProvider>
      </body>
    </html>
  );
}
