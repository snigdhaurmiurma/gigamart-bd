"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useStore } from "@/context/StoreContext";
import ProductCard from "./ProductCard";

export default function HotDealTimer() {
  const { products } = useStore();
  const [secondsLeft, setSecondsLeft] = useState(8 * 3600 + 42 * 60 + 19);

  useEffect(() => {
    const interval = setInterval(() => {
      setSecondsLeft((prev) => (prev > 1 ? prev - 1 : 12 * 3600));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const hours = String(Math.floor(secondsLeft / 3600)).padStart(2, "0");
  const minutes = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, "0");
  const seconds = String(secondsLeft % 60).padStart(2, "0");

  const flashProducts = products.filter((p) => p.isHotDeal).slice(0, 6);

  return (
    <section className="daraz-section" aria-label="Flash Sale">
      <div className="container">
        <h2 className="daraz-section-heading">Flash Sale</h2>

        <div className="daraz-flash-card">
          <div className="daraz-flash-top">
            <div className="daraz-flash-left">
              <span className="daraz-on-sale-text">
                <span className="giga-live-dot" aria-hidden="true" />
                On Sale Now
              </span>
              <div className="daraz-countdown">
                <span className="daraz-ending-label">Ending in</span>
                <span className="daraz-cd-box">{hours}</span>
                <span className="daraz-cd-colon">:</span>
                <span className="daraz-cd-box">{minutes}</span>
                <span className="daraz-cd-colon">:</span>
                <span className="daraz-cd-box">{seconds}</span>
              </div>
            </div>

            <Link href="/category/all?deals=1" className="daraz-shop-all-btn">
              SHOP ALL PRODUCTS
            </Link>
          </div>

          <div className="daraz-flash-body">
            <div className="daraz-grid-6">
              {flashProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
