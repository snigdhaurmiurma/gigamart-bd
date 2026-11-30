import type { Metadata } from "next";
import { Poppins, Hind_Siliguri } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/context/StoreContext";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ToastBanner from "@/components/ToastBanner";
import QuickViewModal from "@/components/QuickViewModal";
import AuthModal from "@/components/AuthModal";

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

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${poppins.variable} ${hindSiliguri.variable}`}>
      <body>
        <StoreProvider>
          <Header />
          <main className="page-transition-shell">{children}</main>
          <Footer />
          <QuickViewModal />
          <AuthModal />
          <ToastBanner />
        </StoreProvider>
      </body>
    </html>
  );
}
