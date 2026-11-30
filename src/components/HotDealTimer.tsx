"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Flame } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import ProductCard from "./ProductCard";

export default function HotDealTimer() {
  const { products } = useStore();
  // Start with a realistic daily flash deal countdown (08h 42m 19s)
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

  const hotDeals = products.filter((p) => p.isHotDeal).slice(0, 8);

  return (
    <section className="section-block" aria-label="Hot Deals">
      <div className="container">
        <div className="hot-deals-box">
          <div className="hot-deals-header">
            <div className="hot-deals-title-group">
              <Flame size={24} />
              <div>
                <h2>Hot Deals — আজকের সেরা অফার</h2>
              </div>
            </div>

            <div className="countdown-group">
              <span className="countdown-label">Ends in:</span>
              <div className="countdown-unit">
                <strong>{hours}</strong>
                <span>Hrs</span>
              </div>
              <span style={{ fontWeight: 800 }}>:</span>
              <div className="countdown-unit">
                <strong>{minutes}</strong>
                <span>Min</span>
              </div>
              <span style={{ fontWeight: 800 }}>:</span>
              <div className="countdown-unit">
                <strong>{seconds}</strong>
                <span>Sec</span>
              </div>
              <Link
                href="/category/all?deals=1"
                style={{
                  marginLeft: "10px",
                  background: "#fff",
                  color: "#f44e20",
                  padding: "7px 14px",
                  borderRadius: "6px",
                  fontWeight: 700,
                  fontSize: "13px",
                }}
              >
                View All Deals
              </Link>
            </div>
          </div>

          <div className="hot-deals-grid-pad">
            <div className="product-grid">
              {hotDeals.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
