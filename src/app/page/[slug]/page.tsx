import React from "react";
import Link from "next/link";
import { POLICY_PAGES } from "@/data/catalog";

export default async function PolicyDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const pageData = POLICY_PAGES[slug];

  if (!pageData) {
    return (
      <div className="container" style={{ padding: "56px 16px", textAlign: "center" }}>
        <h1>Page Not Found</h1>
        <p style={{ color: "#6b7280", marginBottom: "20px" }}>
          The policy page you requested does not exist.
        </p>
        <Link href="/" className="btn-primary">
          Back to Home
        </Link>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: "28px 16px 56px", maxWidth: "860px" }}>
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span>/</span>
        <span style={{ color: "#111827", fontWeight: 600 }}>{pageData.title}</span>
      </nav>

      <article className="panel-card">
        <h1 style={{ margin: "0 0 4px", fontSize: "26px", fontWeight: 800 }}>
          {pageData.title}
        </h1>
        <p className="bn" style={{ margin: "0 0 8px", color: "#0e7a40", fontWeight: 600 }}>
          {pageData.bnTitle}
        </p>
        <div style={{ fontSize: "12.5px", color: "#6b7280", marginBottom: "24px" }}>
          Last Updated: {pageData.updated}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          {pageData.sections.map((section) => (
            <section key={section.heading}>
              <h2 style={{ fontSize: "17px", margin: "0 0 6px" }}>{section.heading}</h2>
              <p style={{ margin: 0, color: "#374151", lineHeight: 1.7, fontSize: "14.5px" }}>
                {section.body}
              </p>
            </section>
          ))}
        </div>

        <div style={{ marginTop: "28px", paddingTop: "18px", borderTop: "1px solid #e5e7eb", display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <Link href="/category/all" className="btn-primary">
            Shop Products
          </Link>
          <Link href="/contact" className="btn-outline">
            Contact Support
          </Link>
        </div>
      </article>
    </div>
  );
}
