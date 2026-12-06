"use client";

import React, { useRef, useState } from "react";
import {
  X,
  Upload,
  Plus,
  Trash2,
  Image as ImageIcon,
  Palette,
  Tag,
  Flame,
  Star,
  Check,
  Save,
  Layers,
  ListChecks,
} from "lucide-react";
import { BRANDS, Product, ProductColor } from "@/data/catalog";
import { ProductMutationResult, useStore } from "@/context/StoreContext";

interface AdminProductModalProps {
  mode: "create" | "edit";
  initialProduct?: Product | null;
  onClose: () => void;
  onSave: (
    data: Omit<Product, "id">,
    existingId?: string
  ) => Promise<ProductMutationResult>;
}

const PRESET_COLORS: ProductColor[] = [
  { name: "Midnight Black", hex: "#111827" },
  { name: "Pearl White", hex: "#f8fafc" },
  { name: "Crimson Red", hex: "#dc2626" },
  { name: "Royal Blue", hex: "#2563eb" },
  { name: "Emerald Green", hex: "#0e7a40" },
  { name: "Vibrant Orange", hex: "#f85606" },
  { name: "Classic Gold", hex: "#d97706" },
  { name: "Rose Pink", hex: "#ec4899" },
];

function makeProductSlug(rawTitle: string): string {
  const base = rawTitle
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `${base || "product"}-${Date.now().toString().slice(-4)}`;
}

async function compressFileToDataUrl(file: File, maxDim = 720): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.onload = () => {
      const img = new window.Image();
      img.onerror = () => resolve(String(reader.result || ""));
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(String(reader.result || ""));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.src = String(reader.result || "");
    };
    reader.readAsDataURL(file);
  });
}

export default function AdminProductModal({
  mode,
  initialProduct,
  onClose,
  onSave,
}: AdminProductModalProps) {
  const { categories } = useStore();
  const defaultCat = initialProduct?.categorySlug || categories[0].slug;
  const defaultCatObj = categories.find((c) => c.slug === defaultCat) || categories[0];

  const [title, setTitle] = useState(initialProduct?.title || "");
  const [bnTitle, setBnTitle] = useState(initialProduct?.bnTitle || "");
  const [categorySlug, setCategorySlug] = useState(defaultCat);
  const [subcategory, setSubcategory] = useState(
    initialProduct?.subcategory || defaultCatObj.subcategories[0] || "General"
  );
  const [customSubcategory, setCustomSubcategory] = useState("");
  const isKnownBrand =
    initialProduct &&
    (initialProduct.brand === "No Brand" ||
      BRANDS.some((b) => b.name === initialProduct.brand));
  const [brand, setBrand] = useState(
    initialProduct ? (isKnownBrand ? initialProduct.brand : "No Brand") : BRANDS[0].name
  );
  const [customBrand, setCustomBrand] = useState(
    initialProduct && !isKnownBrand ? initialProduct.brand : ""
  );

  const [price, setPrice] = useState(initialProduct ? String(initialProduct.price) : "");
  const [oldPrice, setOldPrice] = useState(
    initialProduct ? String(initialProduct.oldPrice) : ""
  );
  const [discountPercent, setDiscountPercent] = useState(
    initialProduct ? String(initialProduct.discountPercent) : "0"
  );
  const [stock, setStock] = useState(initialProduct ? String(initialProduct.stock) : "25");
  const [isHotDeal, setIsHotDeal] = useState(Boolean(initialProduct?.isHotDeal));
  const [isFeatured, setIsFeatured] = useState(
    initialProduct ? Boolean(initialProduct.isFeatured) : true
  );

  // Image & Gallery
  const [image, setImage] = useState(
    initialProduct?.image || "/images/products/aci-pure-soyabean-oil-5l.jpg"
  );
  const [gallery, setGallery] = useState<string[]>(initialProduct?.gallery || []);
  const [newGalleryUrl, setNewGalleryUrl] = useState("");
  const mainFileRef = useRef<HTMLInputElement>(null);
  const galleryFileRef = useRef<HTMLInputElement>(null);

  // Color Variants
  const [colors, setColors] = useState<ProductColor[]>(initialProduct?.colors || []);
  const [newColorName, setNewColorName] = useState("");
  const [newColorHex, setNewColorHex] = useState("#f85606");

  // Size / Pack Variants
  const [variants, setVariants] = useState<string[]>(
    initialProduct?.variants?.length ? initialProduct.variants : ["Standard Pack"]
  );
  const [newVariantText, setNewVariantText] = useState("");

  // Descriptions
  const [description, setDescription] = useState(initialProduct?.description || "");
  const [bnDescription, setBnDescription] = useState(initialProduct?.bnDescription || "");

  // Specifications
  const [specs, setSpecs] = useState<{ label: string; value: string }[]>(
    initialProduct?.specs?.length
      ? initialProduct.specs
      : [
          { label: "Origin", value: "Bangladesh" },
          { label: "Authenticity", value: "100% Original Guaranteed" },
        ]
  );

  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const activeCategoryObj =
    categories.find((c) => c.slug === categorySlug) || categories[0];

  const handleCategoryChange = (nextSlug: string) => {
    setCategorySlug(nextSlug);
    const cat = categories.find((c) => c.slug === nextSlug);
    if (cat && cat.subcategories[0]) {
      setSubcategory(cat.subcategories[0]);
      setCustomSubcategory("");
    }
  };

  // Bidirectional Pricing & Discount % Calculators
  const handlePriceChange = (val: string) => {
    setPrice(val);
    const p = Number(val);
    const old = Number(oldPrice);
    if (p > 0 && old > p) {
      setDiscountPercent(String(Math.round(((old - p) / old) * 100)));
    } else if (p > 0 && old <= p) {
      setDiscountPercent("0");
    }
  };

  const handleOldPriceChange = (val: string) => {
    setOldPrice(val);
    const old = Number(val);
    const p = Number(price);
    if (p > 0 && old > p) {
      setDiscountPercent(String(Math.round(((old - p) / old) * 100)));
    } else {
      setDiscountPercent("0");
    }
  };

  const handleDiscountChange = (val: string) => {
    const pct = Math.max(0, Math.min(90, Number(val) || 0));
    setDiscountPercent(String(pct));
    const old = Number(oldPrice);
    const p = Number(price);
    if (old > 0) {
      const computedPrice = Math.max(1, Math.round(old * (1 - pct / 100)));
      setPrice(String(computedPrice));
    } else if (p > 0 && pct > 0) {
      const computedOld = Math.round(p / (1 - pct / 100));
      setOldPrice(String(computedOld));
    }
  };

  const handleMainImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressFileToDataUrl(file);
      setImage(dataUrl);
    } catch {
      setFormError("Could not process image file. Please try another JPG/PNG.");
    }
  };

  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const uploaded: string[] = [];
    for (const file of Array.from(files).slice(0, 4)) {
      try {
        const dataUrl = await compressFileToDataUrl(file);
        uploaded.push(dataUrl);
      } catch {}
    }
    if (uploaded.length > 0) {
      setGallery((prev) => [...prev, ...uploaded]);
    }
    e.target.value = "";
  };

  const addGalleryUrl = () => {
    const trimmed = newGalleryUrl.trim();
    if (!trimmed) return;
    setGallery((prev) => [...prev, trimmed]);
    setNewGalleryUrl("");
  };

  const addColor = (colorObj?: ProductColor) => {
    const candidate = colorObj || {
      name: newColorName.trim(),
      hex: newColorHex,
    };
    if (!candidate.name) return;
    if (colors.some((c) => c.name.toLowerCase() === candidate.name.toLowerCase())) return;
    setColors((prev) => [...prev, candidate]);
    if (!colorObj) setNewColorName("");
  };

  const addVariant = () => {
    const trimmed = newVariantText.trim();
    if (!trimmed) return;
    if (!variants.includes(trimmed)) {
      setVariants((prev) => [...prev, trimmed]);
    }
    setNewVariantText("");
  };

  const updateSpec = (idx: number, field: "label" | "value", val: string) => {
    setSpecs((prev) => prev.map((row, i) => (i === idx ? { ...row, [field]: val } : row)));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const numPrice = Number(price);
    if (!title.trim()) {
      setFormError("Product Title (English) is required.");
      return;
    }
    if (!numPrice || numPrice <= 0) {
      setFormError("Please enter a valid Selling Price greater than ৳0.");
      return;
    }

    const finalBrand = customBrand.trim() || brand || "No Brand";
    const finalSubcategory =
      customSubcategory.trim() ||
      subcategory.trim() ||
      activeCategoryObj.subcategories[0] ||
      "General";
    const numDiscount = Math.max(0, Math.min(90, Number(discountPercent) || 0));
    let numOld = Number(oldPrice) || numPrice;
    if (numOld < numPrice && numDiscount > 0) {
      numOld = Math.round(numPrice / (1 - numDiscount / 100));
    } else if (numOld < numPrice) {
      numOld = numPrice;
    }
    const computedDiscount =
      numOld > numPrice ? Math.round(((numOld - numPrice) / numOld) * 100) : numDiscount;

    const cleanSpecs = specs.filter((s) => s.label.trim() && s.value.trim());
    const cleanVariants = variants.length > 0 ? variants : ["Standard"];

    const slug =
      mode === "edit" && initialProduct
        ? initialProduct.slug
        : makeProductSlug(title);

    const brandLabelForDesc = finalBrand === "No Brand" ? "GigaMart BD" : finalBrand;

    const payload: Omit<Product, "id"> = {
      slug,
      title: title.trim(),
      bnTitle: bnTitle.trim() || title.trim(),
      categorySlug,
      subcategory: finalSubcategory,
      brand: finalBrand,
      price: numPrice,
      oldPrice: numOld,
      discountPercent: computedDiscount,
      rating: initialProduct?.rating ?? 4.8,
      reviews: initialProduct?.reviews ?? 1,
      stock: Math.max(0, Number(stock) || 0),
      isHotDeal,
      isFeatured,
      image: image.trim() || "/images/products/aci-pure-soyabean-oil-5l.jpg",
      gallery: gallery.filter(Boolean),
      colors,
      variants: cleanVariants,
      description:
        description.trim() ||
        `${title.trim()} — 100% quality checked product available at ${brandLabelForDesc}.`,
      bnDescription:
        bnDescription.trim() ||
        `${brandLabelForDesc} এর মানসম্মত পণ্য — সারা বাংলাদেশে দ্রুত হোম ডেলিভারি।`,
      specs:
        cleanSpecs.length > 0
          ? cleanSpecs
          : [
              { label: "Brand", value: finalBrand },
              { label: "Category", value: activeCategoryObj.name },
              { label: "Subcategory", value: finalSubcategory },
            ],
    };

    setSaving(true);
    const result = await onSave(payload, initialProduct?.id);
    setSaving(false);
    if (!result.ok) {
      setFormError(result.error || "Could not save product to database. Please try again.");
      return;
    }
    onClose();
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={mode === "create" ? "Add New Product" : "Edit Product"}
      onClick={onClose}
    >
      <div className="admin-editor-modal" onClick={(e) => e.stopPropagation()}>
        <div className="admin-editor-head">
          <div>
            <h2 style={{ margin: 0, fontSize: "18px", fontWeight: 800 }}>
              {mode === "create"
                ? "Add New Product Manually"
                : `Edit Product — ${initialProduct?.title}`}
            </h2>
            <div style={{ fontSize: "12px", color: "#64748b" }}>
              Changes sync immediately to Homepage, Categories, Search, Quick View, and Product Page.
            </div>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            style={{ position: "static" }}
            onClick={onClose}
            aria-label="Close product editor"
          >
            <X size={17} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="admin-editor-body">
          {formError && <div className="auth-error-alert">{formError}</div>}

          {/* SECTION 1: Core Titles & Classification */}
          <div className="admin-editor-section">
            <h3>
              <Layers size={15} color="#f85606" /> Basic Information, Subcategory &amp; Brand
            </h3>
            <div className="form-grid-2">
              <div className="form-group">
                <label htmlFor="ed-title">Product Title (English) *</label>
                <input
                  id="ed-title"
                  className="input-field"
                  required
                  placeholder="e.g. Bata North Star Premium Sneaker"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label htmlFor="ed-bntitle" className="bn">
                  বাংলা নাম (Bangla Title)
                </label>
                <input
                  id="ed-bntitle"
                  className="input-field bn"
                  placeholder="যেমন: বাটা নর্থ স্টার প্রিমিয়াম স্নিকার"
                  value={bnTitle}
                  onChange={(e) => setBnTitle(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label htmlFor="ed-cat">Category *</label>
                <select
                  id="ed-cat"
                  className="input-field"
                  value={categorySlug}
                  onChange={(e) => handleCategoryChange(e.target.value)}
                >
                  {categories.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="ed-subcat">Subcategory *</label>
                <select
                  id="ed-subcat"
                  className="input-field"
                  value={subcategory}
                  onChange={(e) => {
                    setSubcategory(e.target.value);
                    setCustomSubcategory("");
                  }}
                >
                  {activeCategoryObj.subcategories.map((sc) => (
                    <option key={sc} value={sc}>
                      {sc}
                    </option>
                  ))}
                  {!activeCategoryObj.subcategories.includes(subcategory) && subcategory && (
                    <option value={subcategory}>{subcategory}</option>
                  )}
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="ed-custom-subcat">Or Add New Subcategory (Optional)</label>
                <input
                  id="ed-custom-subcat"
                  className="input-field"
                  placeholder={`New subcategory under ${activeCategoryObj.name}`}
                  value={customSubcategory}
                  onChange={(e) => setCustomSubcategory(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label htmlFor="ed-brand">Brand</label>
                <select
                  id="ed-brand"
                  className="input-field"
                  value={brand}
                  onChange={(e) => {
                    setBrand(e.target.value);
                    setCustomBrand("");
                  }}
                >
                  <option value="No Brand">No Brand (Unbranded / Generic)</option>
                  {BRANDS.map((b) => (
                    <option key={b.slug} value={b.name}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group" style={{ gridColumn: "1 / -1" }}>
                <label htmlFor="ed-custom-brand">Or Enter Custom Brand Name (Optional)</label>
                <input
                  id="ed-custom-brand"
                  className="input-field"
                  placeholder="Leave blank to use selected brand or 'No Brand'"
                  value={customBrand}
                  onChange={(e) => setCustomBrand(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* SECTION 2: Pricing, Discount %, Stock & Flags */}
          <div className="admin-editor-section">
            <h3>
              <Tag size={15} color="#0e7a40" /> Pricing, Discount, Stock &amp; Deals
            </h3>
            <div className="admin-pricing-grid">
              <div className="form-group">
                <label htmlFor="ed-price">Selling Price (৳) *</label>
                <input
                  id="ed-price"
                  type="number"
                  min={1}
                  required
                  className="input-field"
                  placeholder="e.g. 1490"
                  value={price}
                  onChange={(e) => handlePriceChange(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label htmlFor="ed-oldprice">Regular / Old Price (৳)</label>
                <input
                  id="ed-oldprice"
                  type="number"
                  min={0}
                  className="input-field"
                  placeholder="e.g. 1990"
                  value={oldPrice}
                  onChange={(e) => handleOldPriceChange(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label htmlFor="ed-discount">Discount (%)</label>
                <input
                  id="ed-discount"
                  type="number"
                  min={0}
                  max={90}
                  className="input-field"
                  placeholder="0"
                  value={discountPercent}
                  onChange={(e) => handleDiscountChange(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label htmlFor="ed-stock">Stock Qty *</label>
                <input
                  id="ed-stock"
                  type="number"
                  min={0}
                  required
                  className="input-field"
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                />
              </div>
            </div>

            <div style={{ display: "flex", gap: "18px", flexWrap: "wrap", marginTop: "4px" }}>
              <label className="admin-toggle-check hot">
                <input
                  type="checkbox"
                  checked={isHotDeal}
                  onChange={(e) => setIsHotDeal(e.target.checked)}
                />
                <Flame size={15} /> Feature in Flash Sale / Hot Deals
              </label>

              <label className="admin-toggle-check featured">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                />
                <Star size={15} /> Highlight as Featured Product
              </label>
            </div>
          </div>

          {/* SECTION 3: Product Pictures (Upload from Device OR URL + Gallery) */}
          <div className="admin-editor-section">
            <h3>
              <ImageIcon size={15} color="#2563eb" /> Product Pictures (Upload or Image URL)
            </h3>
            <div className="admin-image-editor-grid">
              <div className="admin-main-img-preview">
                <img src={image} alt="Product preview" />
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label htmlFor="ed-img-url">Main Picture URL</label>
                  <input
                    id="ed-img-url"
                    type="text"
                    className="input-field"
                    placeholder="https://... or /images/products/..."
                    value={image}
                    onChange={(e) => setImage(e.target.value)}
                  />
                </div>
                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                  <input
                    ref={mainFileRef}
                    type="file"
                    accept="image/*"
                    style={{ display: "none" }}
                    onChange={handleMainImageUpload}
                  />
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => mainFileRef.current?.click()}
                  >
                    <Upload size={14} /> Upload Main Photo
                  </button>

                  <input
                    ref={galleryFileRef}
                    type="file"
                    accept="image/*"
                    multiple
                    style={{ display: "none" }}
                    onChange={handleGalleryUpload}
                  />
                  <button
                    type="button"
                    className="btn-outline"
                    onClick={() => galleryFileRef.current?.click()}
                  >
                    <Plus size={14} /> Upload Extra Gallery Photos
                  </button>
                </div>

                {/* Add Extra Gallery Photo via URL */}
                <div style={{ display: "flex", gap: "6px" }}>
                  <input
                    type="text"
                    className="input-field"
                    placeholder="Or paste extra gallery image URL..."
                    value={newGalleryUrl}
                    onChange={(e) => setNewGalleryUrl(e.target.value)}
                  />
                  <button type="button" className="btn-outline" onClick={addGalleryUrl}>
                    Add URL
                  </button>
                </div>

                {gallery.length > 0 && (
                  <div className="admin-gallery-strip">
                    {gallery.map((gSrc, idx) => (
                      <div key={`${gSrc.slice(0, 24)}-${idx}`} className="admin-gallery-item">
                        <img src={gSrc} alt={`Gallery ${idx + 1}`} />
                        <button
                          type="button"
                          aria-label="Remove gallery photo"
                          onClick={() => setGallery((prev) => prev.filter((_, i) => i !== idx))}
                        >
                          <X size={11} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* SECTION 4: Color Variants & Size/Pack Variants */}
          <div className="admin-editor-section">
            <h3>
              <Palette size={15} color="#ec4899" /> Color Variants &amp; Size / Pack Options
            </h3>

            {/* Preset Color Quick Picks */}
            <div style={{ marginBottom: "10px" }}>
              <div style={{ fontSize: "12px", fontWeight: 600, color: "#4b5563", marginBottom: "6px" }}>
                Quick-Add Color Variants:
              </div>
              <div className="color-swatch-row">
                {PRESET_COLORS.map((preset) => {
                  const selected = colors.some((c) => c.name === preset.name);
                  return (
                    <button
                      key={preset.name}
                      type="button"
                      className={`color-swatch-btn ${selected ? "active" : ""}`}
                      onClick={() =>
                        selected
                          ? setColors((prev) => prev.filter((c) => c.name !== preset.name))
                          : addColor(preset)
                      }
                    >
                      <span className="color-swatch-dot" style={{ background: preset.hex }} />
                      <span>{preset.name}</span>
                      {selected && <Check size={12} color="#0e7a40" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Custom Color Input */}
            <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap", marginBottom: "10px" }}>
              <input
                type="color"
                value={newColorHex}
                onChange={(e) => setNewColorHex(e.target.value)}
                style={{ width: "38px", height: "36px", padding: "2px", borderRadius: "6px", border: "1px solid #d4d4d4", cursor: "pointer" }}
                aria-label="Pick custom color"
              />
              <input
                type="text"
                className="input-field"
                style={{ flex: 1, minWidth: "160px" }}
                placeholder="Custom color name (e.g. Sky Blue, Olive)"
                value={newColorName}
                onChange={(e) => setNewColorName(e.target.value)}
              />
              <button type="button" className="btn-outline" onClick={() => addColor()}>
                <Plus size={14} /> Add Color
              </button>
            </div>

            {colors.length > 0 && (
              <div className="color-swatch-row" style={{ marginBottom: "14px" }}>
                {colors.map((c) => (
                  <span key={c.name} className="admin-tag-chip">
                    <span className="color-swatch-dot" style={{ background: c.hex }} />
                    {c.name}
                    <button
                      type="button"
                      onClick={() => setColors((prev) => prev.filter((item) => item.name !== c.name))}
                      aria-label={`Remove ${c.name}`}
                    >
                      <X size={11} />
                    </button>
                  </span>
                ))}
              </div>
            )}

            {/* Size / Pack Variants */}
            <div style={{ fontSize: "12px", fontWeight: 600, color: "#4b5563", marginBottom: "6px" }}>
              Size / Weight / Model Variants:
            </div>
            <div style={{ display: "flex", gap: "8px", marginBottom: "8px" }}>
              <input
                type="text"
                className="input-field"
                placeholder="e.g. 500g, 1kg, EU 42, 8GB/256GB, XL"
                value={newVariantText}
                onChange={(e) => setNewVariantText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addVariant();
                  }
                }}
              />
              <button type="button" className="btn-outline" onClick={addVariant}>
                <Plus size={14} /> Add Variant
              </button>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
              {variants.map((v) => (
                <span key={v} className="admin-tag-chip">
                  {v}
                  <button
                    type="button"
                    onClick={() => setVariants((prev) => prev.filter((item) => item !== v))}
                    aria-label={`Remove variant ${v}`}
                  >
                    <X size={11} />
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* SECTION 5: Descriptions & Specifications */}
          <div className="admin-editor-section">
            <h3>
              <ListChecks size={15} color="#7c3aed" /> Product Details, Description &amp; Specs
            </h3>
            <div className="form-grid-2">
              <div className="form-group">
                <label htmlFor="ed-desc">Description (English)</label>
                <textarea
                  id="ed-desc"
                  rows={3}
                  className="input-field"
                  placeholder="Write full product features, warranty, and highlights..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label htmlFor="ed-bndesc" className="bn">
                  বাংলা বিবরণ (Bangla Description)
                </label>
                <textarea
                  id="ed-bndesc"
                  rows={3}
                  className="input-field bn"
                  placeholder="পণ্যের বিস্তারিত বিবরণ লিখুন..."
                  value={bnDescription}
                  onChange={(e) => setBnDescription(e.target.value)}
                />
              </div>
            </div>

            <div style={{ fontSize: "12px", fontWeight: 600, color: "#4b5563", marginBottom: "6px" }}>
              Specifications Table:
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "7px", marginBottom: "8px" }}>
              {specs.map((row, idx) => (
                <div key={idx} style={{ display: "grid", gridTemplateColumns: "1fr 1.4fr auto", gap: "7px" }}>
                  <input
                    className="input-field"
                    placeholder="Spec Label (e.g. Warranty)"
                    value={row.label}
                    onChange={(e) => updateSpec(idx, "label", e.target.value)}
                  />
                  <input
                    className="input-field"
                    placeholder="Spec Value (e.g. 2 Years Official)"
                    value={row.value}
                    onChange={(e) => updateSpec(idx, "value", e.target.value)}
                  />
                  <button
                    type="button"
                    className="btn-outline"
                    style={{ color: "#dc2626", borderColor: "#fecaca", padding: "0 10px" }}
                    onClick={() => setSpecs((prev) => prev.filter((_, i) => i !== idx))}
                    aria-label="Remove spec row"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
            </div>
            <button
              type="button"
              className="btn-outline"
              onClick={() => setSpecs((prev) => [...prev, { label: "", value: "" }])}
            >
              <Plus size={13} /> Add Specification Row
            </button>
          </div>

          <div className="admin-editor-footer">
            <button type="button" className="btn-outline" onClick={onClose} disabled={saving}>
              Cancel
            </button>
            <button
              type="submit"
              id="admin-save-product-btn"
              className="btn-green"
              style={{ padding: "10px 22px" }}
              disabled={saving}
            >
              <Save size={15} />{" "}
              {saving
                ? "Saving to Database..."
                : mode === "create"
                ? "Publish Product to Storefront"
                : "Save All Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
