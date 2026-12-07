import fs from "fs";
import path from "path";
import crypto from "crypto";
import { Pool } from "pg";
import { attachDatabasePool } from "@vercel/functions";
import {
  CATEGORIES,
  Category,
  ContactMessage,
  INITIAL_PRODUCTS,
  INITIAL_REVIEWS,
  Order,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  Product,
  ProductReview,
  SavedAddress,
  CartItem,
} from "@/data/catalog";

export interface DbCustomerRecord {
  id: string;
  name: string;
  phone: string;
  email: string;
  passwordHash: string;
  verified: boolean;
  provider: "password" | "phone" | "google" | "facebook";
  joinedAt: string;
  points: number;
  gender?: string;
}

export type PublicCustomer = Omit<DbCustomerRecord, "passwordHash">;

export interface DbHealthInfo {
  engine: "postgresql" | "local-server-file";
  connected: boolean;
  isVercelEphemeral?: boolean;
  label: string;
  counts: {
    products: number;
    categories: number;
    customers: number;
    orders: number;
    messages: number;
  };
}

interface LocalDbSchema {
  categories: Category[];
  products: Product[];
  customers: DbCustomerRecord[];
  addresses: SavedAddress[];
  orders: Order[];
  reviews: ProductReview[];
  messages: ContactMessage[];
}

export function normalizeBdPhone(raw: string): string {
  const digits = raw.replace(/[\s-]/g, "");
  if (digits.startsWith("+880")) return "0" + digits.slice(4);
  if (digits.startsWith("880")) return "0" + digits.slice(3);
  return digits;
}

export function toPublicCustomer(rec: DbCustomerRecord): PublicCustomer {
  const { passwordHash: _ignored, ...rest } = rec;
  void _ignored;
  return rest;
}

function getPostgresUrl(): string | null {
  const directCandidates = [
    process.env.DATABASE_URL,
    process.env.POSTGRES_URL,
    process.env.POSTGRES_URL_NON_POOLING,
    process.env.POSTGRES_PRISMA_URL,
    process.env.SUPABASE_DB_URL,
    process.env.NEON_DATABASE_URL,
  ];
  for (const url of directCandidates) {
    if (url && url.trim().startsWith("postgres")) {
      return url.trim();
    }
  }
  // Also auto-detect custom Vercel Storage prefixes (e.g. STORAGE_DATABASE_URL, GIGAMART_POSTGRES_URL)
  for (const [key, val] of Object.entries(process.env)) {
    if (
      val &&
      (key.endsWith("_DATABASE_URL") ||
        key.endsWith("_POSTGRES_URL") ||
        key.endsWith("_POSTGRES_PRISMA_URL")) &&
      val.trim().startsWith("postgres")
    ) {
      return val.trim();
    }
  }
  return null;
}

interface TimedCache<T> {
  value: T;
  expiresAt: number;
}

const CATALOG_CACHE_TTL_MS = 5 * 60_000; // 5 minutes
const HEALTH_CACHE_TTL_MS = 2 * 60_000; // 2 minutes

const globalForDb = globalThis as unknown as {
  __gmPgPool?: Pool;
  __gmPgReadyPromise?: Promise<void>;
  __gmLocalDbCache?: LocalDbSchema;
  __gmCategoriesCache?: TimedCache<Category[]>;
  __gmProductsCache?: TimedCache<Product[]>;
  __gmReviewsCache?: TimedCache<ProductReview[]>;
  __gmHealthCache?: TimedCache<DbHealthInfo>;
};

export function invalidateCatalogCache(): void {
  globalForDb.__gmCategoriesCache = undefined;
  globalForDb.__gmProductsCache = undefined;
  globalForDb.__gmReviewsCache = undefined;
  globalForDb.__gmHealthCache = undefined;
}

function getPool(): Pool | null {
  const url = getPostgresUrl();
  if (!url) return null;
  if (!globalForDb.__gmPgPool) {
    const isLocal = url.includes("localhost") || url.includes("127.0.0.1");
    let normalizedUrl = url;
    if (!isLocal) {
      try {
        const parsed = new URL(url);
        // pg-connection-string treats ?sslmode=require as verify-full and overrides pool.ssl,
        // which breaks Aiven/Supabase custom CA certificates unless stripped here.
        parsed.searchParams.delete("sslmode");
        normalizedUrl = parsed.toString();
      } catch {
        normalizedUrl = url;
      }
    }
    const pool = new Pool({
      connectionString: normalizedUrl,
      ssl: isLocal ? false : { rejectUnauthorized: false },
      max: 10,
      idleTimeoutMillis: 20_000,
      connectionTimeoutMillis: 10_000,
    });
    try {
      attachDatabasePool(pool);
    } catch {
      // Safe no-op outside Vercel Fluid runtime
    }
    globalForDb.__gmPgPool = pool;
  }
  return globalForDb.__gmPgPool;
}

// ==================== LOCAL SERVER-FILE FALLBACK (when DATABASE_URL not yet set) ====================
function getLocalDbFilePath(): string {
  const preferredDir = path.join(process.cwd(), ".data");
  try {
    if (!fs.existsSync(preferredDir)) {
      fs.mkdirSync(preferredDir, { recursive: true });
    }
    return path.join(preferredDir, "gigamart-db.json");
  } catch {
    return "/tmp/gigamart-db.json";
  }
}

function createInitialLocalDb(): LocalDbSchema {
  return {
    categories: CATEGORIES.map((c) => ({ ...c, subcategories: [...c.subcategories] })),
    products: INITIAL_PRODUCTS.map((p) => ({ ...p })),
    customers: [],
    addresses: [],
    orders: [],
    reviews: INITIAL_REVIEWS.map((r) => ({ ...r })),
    messages: [
      {
        id: "msg-welcome-1",
        name: "Nusrat Jahan",
        phone: "01819-445566",
        message: "Hello! Do you offer corporate bulk discount on ACI Pure Oil & Teer Rice?",
        createdAt: "2026-11-29T10:30:00.000Z",
        status: "New",
      },
    ],
  };
}

function readLocalDb(): LocalDbSchema {
  const filePath = getLocalDbFilePath();
  try {
    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath, "utf8");
      const parsed = JSON.parse(raw) as Partial<LocalDbSchema>;
      const initial = createInitialLocalDb();
      const merged: LocalDbSchema = {
        categories: Array.isArray(parsed.categories) && parsed.categories.length > 0 ? parsed.categories : initial.categories,
        products: Array.isArray(parsed.products) && parsed.products.length > 0 ? parsed.products : initial.products,
        customers: Array.isArray(parsed.customers) ? parsed.customers : [],
        addresses: Array.isArray(parsed.addresses) ? parsed.addresses : [],
        orders: Array.isArray(parsed.orders) ? parsed.orders : [],
        reviews: Array.isArray(parsed.reviews) ? parsed.reviews : initial.reviews,
        messages: Array.isArray(parsed.messages) ? parsed.messages : initial.messages,
      };
      globalForDb.__gmLocalDbCache = merged;
      return merged;
    }
  } catch {
    // Fall through to cached or fresh DB
  }
  if (!globalForDb.__gmLocalDbCache) {
    globalForDb.__gmLocalDbCache = createInitialLocalDb();
    writeLocalDb(globalForDb.__gmLocalDbCache);
  }
  return globalForDb.__gmLocalDbCache;
}

function writeLocalDb(data: LocalDbSchema): void {
  globalForDb.__gmLocalDbCache = data;
  try {
    const filePath = getLocalDbFilePath();
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf8");
  } catch {
    // Ignore read-only FS errors in serverless environments without DATABASE_URL
  }
}

// ==================== POSTGRESQL AUTO-BOOTSTRAP & SEED ====================
export function sanitizeDbError(err: unknown): { code?: string; detail: string } {
  const e = err as { code?: string; message?: string } | null;
  const rawMsg = typeof e?.message === "string" ? e.message : String(err || "Unknown database error");
  const safeMsg = rawMsg.replace(/postgres(?:ql)?:\/\/[^\s'"]+/gi, "[redacted-db-url]").slice(0, 300);
  return {
    code: typeof e?.code === "string" ? e.code : undefined,
    detail: safeMsg,
  };
}

async function ensureCategoryImageColumn(pool: Pool): Promise<void> {
  try {
    const colCheck = await pool.query<{ exists: boolean }>(
      `SELECT EXISTS (
         SELECT 1 FROM information_schema.columns
         WHERE table_schema = 'public'
           AND table_name = 'gm_categories'
           AND column_name = 'image'
       ) AS exists`
    );
    if (!colCheck.rows[0]?.exists) {
      await pool.query("ALTER TABLE gm_categories ADD COLUMN IF NOT EXISTS image TEXT");
    }
  } catch (err) {
    console.warn("Optional gm_categories.image column migration skipped:", err);
  }
}

async function ensurePgReady(pool: Pool): Promise<void> {
  if (!globalForDb.__gmPgReadyPromise) {
    globalForDb.__gmPgReadyPromise = (async () => {
      // Fast-path: if core tables already exist on a live DB, avoid running heavy DDL locks on every cold start
      const existingTables = await pool.query<{ ready: boolean }>(
        `SELECT (
           to_regclass('public.gm_categories') IS NOT NULL
           AND to_regclass('public.gm_products') IS NOT NULL
           AND to_regclass('public.gm_customers') IS NOT NULL
           AND to_regclass('public.gm_addresses') IS NOT NULL
           AND to_regclass('public.gm_orders') IS NOT NULL
           AND to_regclass('public.gm_reviews') IS NOT NULL
           AND to_regclass('public.gm_messages') IS NOT NULL
         ) AS ready`
      );

      if (existingTables.rows[0]?.ready) {
        await ensureCategoryImageColumn(pool);
        return;
      }

      await pool.query(`
        CREATE TABLE IF NOT EXISTS gm_categories (
          slug TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          bn_name TEXT NOT NULL,
          icon TEXT NOT NULL,
          accent TEXT NOT NULL,
          subcategories JSONB NOT NULL DEFAULT '[]'::jsonb,
          image TEXT,
          sort_order INT NOT NULL DEFAULT 0
        );

        CREATE TABLE IF NOT EXISTS gm_products (
          id TEXT PRIMARY KEY,
          slug TEXT UNIQUE NOT NULL,
          data JSONB NOT NULL,
          sort_order INT NOT NULL DEFAULT 0,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS gm_customers (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          phone TEXT UNIQUE NOT NULL,
          email TEXT UNIQUE NOT NULL,
          password_hash TEXT NOT NULL,
          verified BOOLEAN NOT NULL DEFAULT TRUE,
          provider TEXT NOT NULL DEFAULT 'password',
          points INT NOT NULL DEFAULT 200,
          gender TEXT,
          joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS gm_addresses (
          id TEXT PRIMARY KEY,
          owner_key TEXT NOT NULL,
          label TEXT NOT NULL,
          full_name TEXT NOT NULL,
          phone TEXT NOT NULL,
          address TEXT NOT NULL,
          zone TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS gm_orders (
          id TEXT PRIMARY KEY,
          customer_name TEXT NOT NULL,
          phone TEXT NOT NULL,
          email TEXT,
          address TEXT NOT NULL,
          delivery_zone TEXT NOT NULL,
          delivery_charge NUMERIC NOT NULL DEFAULT 0,
          payment_method TEXT NOT NULL,
          payment_status TEXT NOT NULL,
          paid_at TEXT,
          trx_id TEXT,
          coupon_code TEXT,
          discount_amount NUMERIC NOT NULL DEFAULT 0,
          subtotal NUMERIC NOT NULL DEFAULT 0,
          total NUMERIC NOT NULL DEFAULT 0,
          status TEXT NOT NULL DEFAULT 'Pending',
          items JSONB NOT NULL DEFAULT '[]'::jsonb,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS gm_reviews (
          id TEXT PRIMARY KEY,
          product_id TEXT NOT NULL,
          author TEXT NOT NULL,
          rating INT NOT NULL,
          comment TEXT NOT NULL,
          verified_purchase BOOLEAN NOT NULL DEFAULT FALSE,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS gm_messages (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          phone TEXT NOT NULL,
          message TEXT NOT NULL,
          status TEXT NOT NULL DEFAULT 'New',
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `);

      await ensureCategoryImageColumn(pool);

      // Seed Categories once if table is empty
      const catCount = await pool.query<{ count: string }>(
        "SELECT COUNT(*)::text AS count FROM gm_categories"
      );
      if (Number(catCount.rows[0]?.count || 0) === 0) {
        for (let i = 0; i < CATEGORIES.length; i++) {
          const c = CATEGORIES[i];
          await pool.query(
            `INSERT INTO gm_categories (slug, name, bn_name, icon, accent, subcategories, sort_order)
             VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7)
             ON CONFLICT (slug) DO NOTHING`,
            [c.slug, c.name, c.bnName, c.icon, c.accentColor, JSON.stringify(c.subcategories), i]
          );
        }
      }

      // Seed Products once if table is empty
      const prodCount = await pool.query<{ count: string }>(
        "SELECT COUNT(*)::text AS count FROM gm_products"
      );
      if (Number(prodCount.rows[0]?.count || 0) === 0) {
        for (let i = 0; i < INITIAL_PRODUCTS.length; i++) {
          const p = INITIAL_PRODUCTS[i];
          await pool.query(
            `INSERT INTO gm_products (id, slug, data, sort_order)
             VALUES ($1, $2, $3::jsonb, $4)
             ON CONFLICT (id) DO NOTHING`,
            [p.id, p.slug, JSON.stringify(p), i]
          );
        }
      }

      // Seed Reviews once if table is empty
      const revCount = await pool.query<{ count: string }>(
        "SELECT COUNT(*)::text AS count FROM gm_reviews"
      );
      if (Number(revCount.rows[0]?.count || 0) === 0) {
        for (const r of INITIAL_REVIEWS) {
          await pool.query(
            `INSERT INTO gm_reviews (id, product_id, author, rating, comment, verified_purchase, created_at)
             VALUES ($1, $2, $3, $4, $5, $6, $7)
             ON CONFLICT (id) DO NOTHING`,
            [r.id, r.productId, r.author, r.rating, r.comment, Boolean(r.verifiedPurchase), r.createdAt]
          );
        }
      }
    })().catch((err) => {
      globalForDb.__gmPgReadyPromise = undefined;
      throw err;
    });
  }
  await globalForDb.__gmPgReadyPromise;
}

// ==================== MAPPERS ====================
interface PgOrderRow {
  id: string;
  customer_name: string;
  phone: string;
  email: string | null;
  address: string;
  delivery_zone: "inside-dhaka" | "sub-dhaka" | "outside-dhaka";
  delivery_charge: string | number;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  paid_at: string | null;
  trx_id: string | null;
  coupon_code: string | null;
  discount_amount: string | number;
  subtotal: string | number;
  total: string | number;
  status: OrderStatus;
  items: CartItem[];
  created_at: Date | string;
}

function mapPgOrder(r: PgOrderRow): Order {
  return {
    id: r.id,
    createdAt: r.created_at instanceof Date ? r.created_at.toISOString() : String(r.created_at),
    customerName: r.customer_name,
    phone: r.phone,
    email: r.email || undefined,
    address: r.address,
    deliveryZone: r.delivery_zone,
    deliveryCharge: Number(r.delivery_charge),
    paymentMethod: r.payment_method,
    paymentStatus: r.payment_status,
    paidAt: r.paid_at || undefined,
    trxId: r.trx_id || undefined,
    couponCode: r.coupon_code || undefined,
    discountAmount: Number(r.discount_amount),
    subtotal: Number(r.subtotal),
    total: Number(r.total),
    status: r.status,
    items: Array.isArray(r.items) ? r.items : [],
  };
}

interface PgCustomerRow {
  id: string;
  name: string;
  phone: string;
  email: string;
  password_hash: string;
  verified: boolean;
  provider: "password" | "phone" | "google" | "facebook";
  points: number;
  gender: string | null;
  joined_at: Date | string;
}

function mapPgCustomer(r: PgCustomerRow): DbCustomerRecord {
  return {
    id: r.id,
    name: r.name,
    phone: r.phone,
    email: r.email,
    passwordHash: r.password_hash,
    verified: r.verified,
    provider: r.provider,
    points: Number(r.points ?? 200),
    gender: r.gender || undefined,
    joinedAt: r.joined_at instanceof Date ? r.joined_at.toISOString() : String(r.joined_at),
  };
}

// ==================== HEALTH & METADATA ====================
export async function dbHealth(): Promise<DbHealthInfo> {
  const pool = getPool();
  if (pool) {
    const cached = globalForDb.__gmHealthCache;
    if (cached && cached.expiresAt > Date.now()) {
      return cached.value;
    }
    await ensurePgReady(pool);
    const [p, c, cu, o, m] = await Promise.all([
      pool.query<{ count: string }>("SELECT COUNT(*)::text AS count FROM gm_products"),
      pool.query<{ count: string }>("SELECT COUNT(*)::text AS count FROM gm_categories"),
      pool.query<{ count: string }>("SELECT COUNT(*)::text AS count FROM gm_customers"),
      pool.query<{ count: string }>("SELECT COUNT(*)::text AS count FROM gm_orders"),
      pool.query<{ count: string }>("SELECT COUNT(*)::text AS count FROM gm_messages"),
    ]);
    const info: DbHealthInfo = {
      engine: "postgresql",
      connected: true,
      isVercelEphemeral: false,
      label: "PostgreSQL Cloud Database (Live)",
      counts: {
        products: Number(p.rows[0]?.count || 0),
        categories: Number(c.rows[0]?.count || 0),
        customers: Number(cu.rows[0]?.count || 0),
        orders: Number(o.rows[0]?.count || 0),
        messages: Number(m.rows[0]?.count || 0),
      },
    };
    globalForDb.__gmHealthCache = { value: info, expiresAt: Date.now() + HEALTH_CACHE_TTL_MS };
    return info;
  }

  const db = readLocalDb();
  const isVercel = Boolean(process.env.VERCEL);
  return {
    engine: "local-server-file",
    connected: true,
    isVercelEphemeral: isVercel,
    label: isVercel
      ? "Temporary Vercel Storage (Connect PostgreSQL for Permanent Multi-Device Sync)"
      : "Server Storage (Connect PostgreSQL for Cloud Multi-Instance)",
    counts: {
      products: db.products.length,
      categories: db.categories.length,
      customers: db.customers.length,
      orders: db.orders.length,
      messages: db.messages.length,
    },
  };
}

// ==================== CATEGORIES & SUBCATEGORIES ====================
export async function dbGetCategories(): Promise<Category[]> {
  const pool = getPool();
  if (pool) {
    const cached = globalForDb.__gmCategoriesCache;
    if (cached && cached.expiresAt > Date.now()) {
      return cached.value;
    }
    await ensurePgReady(pool);
    try {
      const res = await pool.query<{
        slug: string;
        name: string;
        bn_name: string;
        icon: string;
        accent: string;
        subcategories: string[];
        image: string | null;
      }>("SELECT slug, name, bn_name, icon, accent, subcategories, image FROM gm_categories ORDER BY sort_order ASC");
      const rows = res.rows.map((r) => ({
        slug: r.slug,
        name: r.name,
        bnName: r.bn_name,
        icon: r.icon,
        accentColor: r.accent,
        subcategories: Array.isArray(r.subcategories) ? r.subcategories : [],
        image: r.image || undefined,
      }));
      globalForDb.__gmCategoriesCache = { value: rows, expiresAt: Date.now() + CATALOG_CACHE_TTL_MS };
      return rows;
    } catch (err) {
      const pgErr = err as { code?: string };
      if (pgErr?.code === "42703") {
        const res = await pool.query<{
          slug: string;
          name: string;
          bn_name: string;
          icon: string;
          accent: string;
          subcategories: string[];
        }>("SELECT slug, name, bn_name, icon, accent, subcategories FROM gm_categories ORDER BY sort_order ASC");
        const rows = res.rows.map((r) => ({
          slug: r.slug,
          name: r.name,
          bnName: r.bn_name,
          icon: r.icon,
          accentColor: r.accent,
          subcategories: Array.isArray(r.subcategories) ? r.subcategories : [],
        }));
        globalForDb.__gmCategoriesCache = { value: rows, expiresAt: Date.now() + CATALOG_CACHE_TTL_MS };
        return rows;
      }
      throw err;
    }
  }
  return readLocalDb().categories;
}

export async function dbAddCategory(params: {
  name: string;
  bnName?: string;
  accentColor?: string;
  image?: string;
  subcategories?: string[];
}): Promise<{ category: Category; categories: Category[] }> {
  const cleanName = params.name.trim();
  const baseSlug =
    cleanName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || `category-${Date.now().toString().slice(-4)}`;

  const existing = await dbGetCategories();
  let slug = baseSlug;
  if (existing.some((c) => c.slug === slug)) {
    slug = `${baseSlug}-${Date.now().toString().slice(-4)}`;
  }

  const subs = (params.subcategories || [])
    .map((s) => s.trim())
    .filter(Boolean);
  const newCategory: Category = {
    slug,
    name: cleanName,
    bnName: params.bnName?.trim() || cleanName,
    icon: "Tag",
    accentColor: params.accentColor?.trim() || "#f85606",
    subcategories: subs.length > 0 ? subs : ["General"],
    image: params.image?.trim() || undefined,
  };

  const pool = getPool();
  if (pool) {
    await ensurePgReady(pool);
    const maxOrder = await pool.query<{ max_order: number | null }>(
      "SELECT MAX(sort_order) AS max_order FROM gm_categories"
    );
    const nextOrder = Number(maxOrder.rows[0]?.max_order ?? existing.length) + 1;
    await pool.query(
      `INSERT INTO gm_categories (slug, name, bn_name, icon, accent, subcategories, image, sort_order)
       VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7, $8)`,
      [
        newCategory.slug,
        newCategory.name,
        newCategory.bnName,
        newCategory.icon,
        newCategory.accentColor,
        JSON.stringify(newCategory.subcategories),
        newCategory.image || null,
        nextOrder,
      ]
    );
    invalidateCatalogCache();
    return { category: newCategory, categories: await dbGetCategories() };
  }

  const db = readLocalDb();
  db.categories = [...db.categories, newCategory];
  writeLocalDb(db);
  return { category: newCategory, categories: db.categories };
}

export async function dbUpdateCategory(
  slug: string,
  patch: { name?: string; bnName?: string; accentColor?: string; image?: string }
): Promise<Category[]> {
  const pool = getPool();
  if (pool) {
    await ensurePgReady(pool);
    const existing = await dbGetCategories();
    const target = existing.find((c) => c.slug === slug);
    if (!target) return existing;
    const nextName = patch.name?.trim() || target.name;
    const nextBn = patch.bnName?.trim() || target.bnName;
    const nextAccent = patch.accentColor?.trim() || target.accentColor;
    const nextImg =
      patch.image !== undefined ? patch.image.trim() || null : target.image || null;
    await pool.query(
      "UPDATE gm_categories SET name = $1, bn_name = $2, accent = $3, image = $4 WHERE slug = $5",
      [nextName, nextBn, nextAccent, nextImg, slug]
    );
    invalidateCatalogCache();
    return dbGetCategories();
  }

  const db = readLocalDb();
  db.categories = db.categories.map((cat) =>
    cat.slug === slug
      ? {
          ...cat,
          name: patch.name?.trim() || cat.name,
          bnName: patch.bnName?.trim() || cat.bnName,
          accentColor: patch.accentColor?.trim() || cat.accentColor,
          image: patch.image !== undefined ? patch.image.trim() || undefined : cat.image,
        }
      : cat
  );
  writeLocalDb(db);
  return db.categories;
}

export async function dbDeleteCategory(slug: string): Promise<Category[]> {
  const pool = getPool();
  if (pool) {
    await ensurePgReady(pool);
    await pool.query("DELETE FROM gm_categories WHERE slug = $1", [slug]);
    invalidateCatalogCache();
    return dbGetCategories();
  }

  const db = readLocalDb();
  db.categories = db.categories.filter((c) => c.slug !== slug);
  writeLocalDb(db);
  return db.categories;
}

export async function dbAddSubcategory(categorySlug: string, name: string): Promise<Category[]> {
  const cleaned = name.trim();
  if (!cleaned) return dbGetCategories();

  const pool = getPool();
  if (pool) {
    await ensurePgReady(pool);
    const row = await pool.query<{ subcategories: string[] }>(
      "SELECT subcategories FROM gm_categories WHERE slug = $1",
      [categorySlug]
    );
    if (row.rows[0]) {
      const subs = Array.isArray(row.rows[0].subcategories) ? row.rows[0].subcategories : [];
      if (!subs.some((s) => s.toLowerCase() === cleaned.toLowerCase())) {
        await pool.query(
          "UPDATE gm_categories SET subcategories = $1::jsonb WHERE slug = $2",
          [JSON.stringify([...subs, cleaned]), categorySlug]
        );
        invalidateCatalogCache();
      }
    }
    return dbGetCategories();
  }

  const db = readLocalDb();
  db.categories = db.categories.map((cat) => {
    if (cat.slug !== categorySlug) return cat;
    if (cat.subcategories.some((s) => s.toLowerCase() === cleaned.toLowerCase())) return cat;
    return { ...cat, subcategories: [...cat.subcategories, cleaned] };
  });
  writeLocalDb(db);
  return db.categories;
}

export async function dbRemoveSubcategory(categorySlug: string, name: string): Promise<Category[]> {
  const pool = getPool();
  if (pool) {
    await ensurePgReady(pool);
    const row = await pool.query<{ subcategories: string[] }>(
      "SELECT subcategories FROM gm_categories WHERE slug = $1",
      [categorySlug]
    );
    if (row.rows[0]) {
      const subs = Array.isArray(row.rows[0].subcategories) ? row.rows[0].subcategories : [];
      await pool.query(
        "UPDATE gm_categories SET subcategories = $1::jsonb WHERE slug = $2",
        [JSON.stringify(subs.filter((s) => s !== name)), categorySlug]
      );
      invalidateCatalogCache();
    }
    return dbGetCategories();
  }

  const db = readLocalDb();
  db.categories = db.categories.map((cat) =>
    cat.slug === categorySlug
      ? { ...cat, subcategories: cat.subcategories.filter((s) => s !== name) }
      : cat
  );
  writeLocalDb(db);
  return db.categories;
}

// ==================== PRODUCTS ====================
export async function dbGetProducts(): Promise<Product[]> {
  const pool = getPool();
  if (pool) {
    const cached = globalForDb.__gmProductsCache;
    if (cached && cached.expiresAt > Date.now()) {
      return cached.value;
    }
    await ensurePgReady(pool);
    const res = await pool.query<{ data: Product }>(
      "SELECT data FROM gm_products ORDER BY sort_order ASC, created_at DESC"
    );
    const rows = res.rows.map((r) => r.data);
    globalForDb.__gmProductsCache = { value: rows, expiresAt: Date.now() + CATALOG_CACHE_TTL_MS };
    return rows;
  }
  return readLocalDb().products;
}

export async function dbGetProductBySlug(rawSlug: string): Promise<Product | null> {
  const decoded = decodeURIComponent(rawSlug || "").trim().toLowerCase();
  if (!decoded) return null;

  const pool = getPool();
  if (pool) {
    const cached = globalForDb.__gmProductsCache;
    if (cached && cached.expiresAt > Date.now()) {
      const hit = cached.value.find(
        (p) => p.slug.toLowerCase() === decoded || p.id.toLowerCase() === decoded
      );
      if (hit) return hit;
    }
    await ensurePgReady(pool);
    const res = await pool.query<{ data: Product }>(
      "SELECT data FROM gm_products WHERE LOWER(slug) = $1 OR LOWER(id) = $1 LIMIT 1",
      [decoded]
    );
    return res.rows[0]?.data || null;
  }

  const found = readLocalDb().products.find(
    (p) => p.slug.toLowerCase() === decoded || p.id.toLowerCase() === decoded
  );
  return found || null;
}

export async function dbAddProduct(productData: Omit<Product, "id">): Promise<Product> {
  const newProduct: Product = {
    ...productData,
    id: `gm-custom-${Date.now()}-${crypto.randomBytes(2).toString("hex")}`,
  };

  const pool = getPool();
  if (pool) {
    await ensurePgReady(pool);
    // Ensure unique slug if duplicate exists
    const existingSlug = await pool.query("SELECT id FROM gm_products WHERE slug = $1", [newProduct.slug]);
    if (existingSlug.rows.length > 0) {
      newProduct.slug = `${newProduct.slug}-${Date.now().toString().slice(-4)}`;
    }
    await pool.query(
      `INSERT INTO gm_products (id, slug, data, sort_order)
       VALUES ($1, $2, $3::jsonb, -1)`,
      [newProduct.id, newProduct.slug, JSON.stringify(newProduct)]
    );
    invalidateCatalogCache();
    if (newProduct.subcategory) {
      await dbAddSubcategory(newProduct.categorySlug, newProduct.subcategory);
    }
    return newProduct;
  }

  const db = readLocalDb();
  if (db.products.some((p) => p.slug === newProduct.slug)) {
    newProduct.slug = `${newProduct.slug}-${Date.now().toString().slice(-4)}`;
  }
  db.products = [newProduct, ...db.products];
  writeLocalDb(db);
  if (newProduct.subcategory) {
    await dbAddSubcategory(newProduct.categorySlug, newProduct.subcategory);
  }
  return newProduct;
}

export async function dbUpdateProduct(id: string, patch: Partial<Product>): Promise<Product | null> {
  const pool = getPool();
  if (pool) {
    await ensurePgReady(pool);
    const found = await pool.query<{ data: Product }>(
      "SELECT data FROM gm_products WHERE id = $1",
      [id]
    );
    if (!found.rows[0]) return null;
    const prev = found.rows[0].data;
    const nextPrice = patch.price ?? prev.price;
    const nextOld = patch.oldPrice ?? prev.oldPrice;
    const nextDiscount =
      typeof patch.discountPercent === "number"
        ? patch.discountPercent
        : nextOld > nextPrice
        ? Math.round(((nextOld - nextPrice) / nextOld) * 100)
        : 0;
    const updated: Product = { ...prev, ...patch, id: prev.id, discountPercent: nextDiscount };
    await pool.query(
      "UPDATE gm_products SET slug = $1, data = $2::jsonb WHERE id = $3",
      [updated.slug, JSON.stringify(updated), id]
    );
    invalidateCatalogCache();
    if (updated.subcategory && updated.categorySlug) {
      await dbAddSubcategory(updated.categorySlug, updated.subcategory);
    }
    return updated;
  }

  const db = readLocalDb();
  let updatedItem: Product | null = null;
  db.products = db.products.map((p) => {
    if (p.id !== id) return p;
    const nextPrice = patch.price ?? p.price;
    const nextOld = patch.oldPrice ?? p.oldPrice;
    const nextDiscount =
      typeof patch.discountPercent === "number"
        ? patch.discountPercent
        : nextOld > nextPrice
        ? Math.round(((nextOld - nextPrice) / nextOld) * 100)
        : 0;
    updatedItem = { ...p, ...patch, id: p.id, discountPercent: nextDiscount };
    return updatedItem;
  });
  writeLocalDb(db);
  if (updatedItem && (updatedItem as Product).subcategory) {
    await dbAddSubcategory((updatedItem as Product).categorySlug, (updatedItem as Product).subcategory);
  }
  return updatedItem;
}

export async function dbDeleteProduct(id: string): Promise<void> {
  const pool = getPool();
  if (pool) {
    await ensurePgReady(pool);
    await pool.query("DELETE FROM gm_products WHERE id = $1", [id]);
    invalidateCatalogCache();
    return;
  }
  const db = readLocalDb();
  db.products = db.products.filter((p) => p.id !== id);
  writeLocalDb(db);
}

export async function dbResetCatalog(): Promise<{ categories: Category[]; products: Product[] }> {
  const pool = getPool();
  if (pool) {
    await ensurePgReady(pool);
    await pool.query("DELETE FROM gm_products");
    await pool.query("DELETE FROM gm_categories");
    for (let i = 0; i < CATEGORIES.length; i++) {
      const c = CATEGORIES[i];
      await pool.query(
        `INSERT INTO gm_categories (slug, name, bn_name, icon, accent, subcategories, sort_order)
         VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7)`,
        [c.slug, c.name, c.bnName, c.icon, c.accentColor, JSON.stringify(c.subcategories), i]
      );
    }
    for (let i = 0; i < INITIAL_PRODUCTS.length; i++) {
      const p = INITIAL_PRODUCTS[i];
      await pool.query(
        `INSERT INTO gm_products (id, slug, data, sort_order)
         VALUES ($1, $2, $3::jsonb, $4)`,
        [p.id, p.slug, JSON.stringify(p), i]
      );
    }
    invalidateCatalogCache();
    return { categories: await dbGetCategories(), products: await dbGetProducts() };
  }

  const db = readLocalDb();
  db.categories = CATEGORIES.map((c) => ({ ...c, subcategories: [...c.subcategories] }));
  db.products = INITIAL_PRODUCTS.map((p) => ({ ...p }));
  writeLocalDb(db);
  return { categories: db.categories, products: db.products };
}

export async function dbImportCatalogBatch(params: {
  categories?: Category[];
  products?: Product[];
  clearFirst?: boolean;
}): Promise<{ importedCategories: number; importedProducts: number }> {
  const incomingCats = Array.isArray(params.categories) ? params.categories : [];
  const incomingProds = Array.isArray(params.products) ? params.products : [];

  const pool = getPool();
  if (pool) {
    await ensurePgReady(pool);
    if (params.clearFirst) {
      await pool.query("DELETE FROM gm_products");
      await pool.query("DELETE FROM gm_categories");
    }

    let importedCategories = 0;
    for (let i = 0; i < incomingCats.length; i++) {
      const c = incomingCats[i];
      if (!c || !c.slug || !c.name) continue;
      const subs = Array.isArray(c.subcategories) ? c.subcategories : ["General"];
      await pool.query(
        `INSERT INTO gm_categories (slug, name, bn_name, icon, accent, subcategories, image, sort_order)
         VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7, $8)
         ON CONFLICT (slug) DO UPDATE SET
           name = EXCLUDED.name,
           bn_name = EXCLUDED.bn_name,
           icon = EXCLUDED.icon,
           accent = EXCLUDED.accent,
           subcategories = EXCLUDED.subcategories,
           image = COALESCE(EXCLUDED.image, gm_categories.image)`,
        [
          String(c.slug).trim(),
          String(c.name).trim(),
          String(c.bnName || c.name).trim(),
          String(c.icon || "Tag"),
          String(c.accentColor || "#f85606"),
          JSON.stringify(subs),
          c.image || null,
          i,
        ]
      );
      importedCategories++;
    }

    let importedProducts = 0;
    for (let i = 0; i < incomingProds.length; i++) {
      const p = incomingProds[i];
      if (!p || !p.id || !p.slug || !p.title) continue;
      const safeId = String(p.id).trim();
      let safeSlug = String(p.slug).trim();
      const slugConflict = await pool.query<{ id: string }>(
        "SELECT id FROM gm_products WHERE slug = $1 AND id <> $2 LIMIT 1",
        [safeSlug, safeId]
      );
      if (slugConflict.rows.length > 0) {
        safeSlug = `${safeSlug}-${Date.now().toString().slice(-4)}-${i}`;
      }
      const normalized: Product = { ...p, id: safeId, slug: safeSlug };
      await pool.query(
        `INSERT INTO gm_products (id, slug, data, sort_order)
         VALUES ($1, $2, $3::jsonb, -1)
         ON CONFLICT (id) DO UPDATE SET
           slug = EXCLUDED.slug,
           data = EXCLUDED.data`,
        [safeId, safeSlug, JSON.stringify(normalized)]
      );
      importedProducts++;
    }

    invalidateCatalogCache();
    return { importedCategories, importedProducts };
  }

  const db = readLocalDb();
  if (params.clearFirst) {
    db.categories = [];
    db.products = [];
  }

  let importedCategories = 0;
  for (const c of incomingCats) {
    if (!c || !c.slug || !c.name) continue;
    const idx = db.categories.findIndex((x) => x.slug === c.slug);
    if (idx >= 0) {
      db.categories[idx] = { ...db.categories[idx], ...c };
    } else {
      db.categories.push(c);
    }
    importedCategories++;
  }

  let importedProducts = 0;
  for (const p of incomingProds) {
    if (!p || !p.id || !p.slug || !p.title) continue;
    const idx = db.products.findIndex((x) => x.id === p.id || x.slug === p.slug);
    if (idx >= 0) {
      db.products[idx] = { ...db.products[idx], ...p };
    } else {
      db.products.unshift(p);
    }
    importedProducts++;
  }

  writeLocalDb(db);
  return { importedCategories, importedProducts };
}

// ==================== CUSTOMERS ====================
export async function dbGetAllCustomers(): Promise<PublicCustomer[]> {
  const pool = getPool();
  if (pool) {
    await ensurePgReady(pool);
    const res = await pool.query<PgCustomerRow>(
      "SELECT * FROM gm_customers ORDER BY joined_at DESC"
    );
    return res.rows.map((r) => toPublicCustomer(mapPgCustomer(r)));
  }
  return readLocalDb().customers.map(toPublicCustomer);
}

export async function dbFindCustomerById(id: string): Promise<DbCustomerRecord | null> {
  const pool = getPool();
  if (pool) {
    await ensurePgReady(pool);
    const res = await pool.query<PgCustomerRow>(
      "SELECT * FROM gm_customers WHERE id = $1 LIMIT 1",
      [id]
    );
    return res.rows[0] ? mapPgCustomer(res.rows[0]) : null;
  }
  return readLocalDb().customers.find((c) => c.id === id) || null;
}

export async function dbFindCustomerByIdentifier(
  rawIdentifier: string
): Promise<DbCustomerRecord | null> {
  const cleaned = rawIdentifier.trim();
  if (!cleaned) return null;
  const normPhone = normalizeBdPhone(cleaned);
  const lowerEmail = cleaned.toLowerCase();

  const pool = getPool();
  if (pool) {
    await ensurePgReady(pool);
    const res = await pool.query<PgCustomerRow>(
      "SELECT * FROM gm_customers WHERE phone = $1 OR LOWER(email) = $2 LIMIT 1",
      [normPhone, lowerEmail]
    );
    return res.rows[0] ? mapPgCustomer(res.rows[0]) : null;
  }
  return (
    readLocalDb().customers.find(
      (c) =>
        normalizeBdPhone(c.phone) === normPhone ||
        c.email.toLowerCase() === lowerEmail
    ) || null
  );
}

export async function dbCreateCustomer(params: {
  name: string;
  phone: string;
  email: string;
  passwordHash: string;
  verified?: boolean;
  provider?: "password" | "phone" | "google" | "facebook";
  points?: number;
  gender?: string;
}): Promise<DbCustomerRecord> {
  const rec: DbCustomerRecord = {
    id: `cust_${Date.now().toString(36)}_${crypto.randomBytes(3).toString("hex")}`,
    name: params.name.trim(),
    phone: normalizeBdPhone(params.phone),
    email: params.email.trim().toLowerCase(),
    passwordHash: params.passwordHash,
    verified: params.verified ?? true,
    provider: params.provider || "password",
    points: params.points ?? 200,
    gender: params.gender,
    joinedAt: new Date().toISOString(),
  };

  const pool = getPool();
  if (pool) {
    await ensurePgReady(pool);
    await pool.query(
      `INSERT INTO gm_customers (id, name, phone, email, password_hash, verified, provider, points, gender, joined_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
      [
        rec.id,
        rec.name,
        rec.phone,
        rec.email,
        rec.passwordHash,
        rec.verified,
        rec.provider,
        rec.points,
        rec.gender || null,
        rec.joinedAt,
      ]
    );
    return rec;
  }

  const db = readLocalDb();
  db.customers = [rec, ...db.customers];
  writeLocalDb(db);
  return rec;
}

export async function dbUpdateCustomerProfile(
  id: string,
  patch: { name?: string; email?: string; gender?: string }
): Promise<DbCustomerRecord | null> {
  const pool = getPool();
  if (pool) {
    await ensurePgReady(pool);
    const existing = await dbFindCustomerById(id);
    if (!existing) return null;
    const nextName = patch.name?.trim() || existing.name;
    const nextEmail = patch.email?.trim().toLowerCase() || existing.email;
    const nextGender = patch.gender !== undefined ? patch.gender : existing.gender;
    await pool.query(
      "UPDATE gm_customers SET name = $1, email = $2, gender = $3 WHERE id = $4",
      [nextName, nextEmail, nextGender || null, id]
    );
    return dbFindCustomerById(id);
  }

  const db = readLocalDb();
  let updated: DbCustomerRecord | null = null;
  db.customers = db.customers.map((c) => {
    if (c.id !== id) return c;
    updated = {
      ...c,
      name: patch.name?.trim() || c.name,
      email: patch.email?.trim().toLowerCase() || c.email,
      gender: patch.gender !== undefined ? patch.gender : c.gender,
    };
    return updated;
  });
  writeLocalDb(db);
  return updated;
}

export async function dbUpdateCustomerPassword(
  rawIdentifier: string,
  newPasswordHash: string
): Promise<DbCustomerRecord | null> {
  const target = await dbFindCustomerByIdentifier(rawIdentifier);
  if (!target) return null;

  const pool = getPool();
  if (pool) {
    await ensurePgReady(pool);
    await pool.query("UPDATE gm_customers SET password_hash = $1 WHERE id = $2", [
      newPasswordHash,
      target.id,
    ]);
    return { ...target, passwordHash: newPasswordHash };
  }

  const db = readLocalDb();
  db.customers = db.customers.map((c) =>
    c.id === target.id ? { ...c, passwordHash: newPasswordHash } : c
  );
  writeLocalDb(db);
  return { ...target, passwordHash: newPasswordHash };
}

export async function dbDeleteCustomer(phoneOrId: string): Promise<void> {
  const norm = normalizeBdPhone(phoneOrId);
  const pool = getPool();
  if (pool) {
    await ensurePgReady(pool);
    await pool.query("DELETE FROM gm_customers WHERE id = $1 OR phone = $2", [
      phoneOrId,
      norm,
    ]);
    return;
  }

  const db = readLocalDb();
  db.customers = db.customers.filter(
    (c) => c.id !== phoneOrId && normalizeBdPhone(c.phone) !== norm
  );
  writeLocalDb(db);
}

// ==================== ADDRESSES (SCOPED PER LOGGED-IN USER) ====================
export async function dbGetAddressesByOwner(ownerKey: string): Promise<SavedAddress[]> {
  if (!ownerKey) return [];
  const pool = getPool();
  if (pool) {
    await ensurePgReady(pool);
    const res = await pool.query<{
      id: string;
      owner_key: string;
      label: string;
      full_name: string;
      phone: string;
      address: string;
      zone: "inside-dhaka" | "sub-dhaka" | "outside-dhaka";
    }>(
      "SELECT id, owner_key, label, full_name, phone, address, zone FROM gm_addresses WHERE owner_key = $1 ORDER BY created_at DESC",
      [ownerKey]
    );
    return res.rows.map((r) => ({
      id: r.id,
      ownerKey: r.owner_key,
      label: r.label,
      fullName: r.full_name,
      phone: r.phone,
      address: r.address,
      zone: r.zone,
    }));
  }
  return readLocalDb().addresses.filter((a) => a.ownerKey === ownerKey);
}

export async function dbAddAddress(
  ownerKey: string,
  addr: Omit<SavedAddress, "id" | "ownerKey">
): Promise<SavedAddress> {
  const existing = await dbGetAddressesByOwner(ownerKey);
  const dup = existing.find(
    (a) => a.address.trim().toLowerCase() === addr.address.trim().toLowerCase()
  );
  if (dup) return dup;

  const created: SavedAddress = {
    id: `addr_${Date.now().toString(36)}_${crypto.randomBytes(2).toString("hex")}`,
    ownerKey,
    label: addr.label.trim(),
    fullName: addr.fullName.trim(),
    phone: addr.phone.trim(),
    address: addr.address.trim(),
    zone: addr.zone,
  };

  const pool = getPool();
  if (pool) {
    await ensurePgReady(pool);
    await pool.query(
      `INSERT INTO gm_addresses (id, owner_key, label, full_name, phone, address, zone)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        created.id,
        ownerKey,
        created.label,
        created.fullName,
        created.phone,
        created.address,
        created.zone,
      ]
    );
    return created;
  }

  const db = readLocalDb();
  db.addresses = [created, ...db.addresses];
  writeLocalDb(db);
  return created;
}

export async function dbDeleteAddress(ownerKey: string, id: string): Promise<void> {
  const pool = getPool();
  if (pool) {
    await ensurePgReady(pool);
    await pool.query("DELETE FROM gm_addresses WHERE id = $1 AND owner_key = $2", [
      id,
      ownerKey,
    ]);
    return;
  }
  const db = readLocalDb();
  db.addresses = db.addresses.filter((a) => !(a.id === id && a.ownerKey === ownerKey));
  writeLocalDb(db);
}

// ==================== ORDERS ====================
export async function dbGetAllOrders(): Promise<Order[]> {
  const pool = getPool();
  if (pool) {
    await ensurePgReady(pool);
    const res = await pool.query<PgOrderRow>(
      "SELECT * FROM gm_orders ORDER BY created_at DESC"
    );
    return res.rows.map(mapPgOrder);
  }
  return readLocalDb().orders;
}

export async function dbGetOrdersForCustomer(phone: string, email: string): Promise<Order[]> {
  const normPhone = normalizeBdPhone(phone || "");
  const lowerEmail = (email || "").trim().toLowerCase();
  const all = await dbGetAllOrders();
  return all.filter((o) => {
    const op = normalizeBdPhone(o.phone || "");
    const oe = (o.email || "").trim().toLowerCase();
    return (
      (normPhone.length >= 10 && op === normPhone) ||
      (Boolean(lowerEmail) && oe === lowerEmail)
    );
  });
}

export async function dbGetOrderById(orderId: string): Promise<Order | null> {
  const cleaned = orderId.trim().toUpperCase();
  const pool = getPool();
  if (pool) {
    await ensurePgReady(pool);
    const res = await pool.query<PgOrderRow>(
      "SELECT * FROM gm_orders WHERE UPPER(id) = $1 LIMIT 1",
      [cleaned]
    );
    return res.rows[0] ? mapPgOrder(res.rows[0]) : null;
  }
  return readLocalDb().orders.find((o) => o.id.toUpperCase() === cleaned) || null;
}

async function adjustStockForItems(items: CartItem[], direction: -1 | 1): Promise<void> {
  const pool = getPool();
  if (pool) {
    await ensurePgReady(pool);
    for (const item of items) {
      const res = await pool.query<{ data: Product }>(
        "SELECT data FROM gm_products WHERE id = $1",
        [item.productId]
      );
      if (res.rows[0]) {
        const prod = res.rows[0].data;
        const nextStock = Math.max(0, prod.stock + direction * item.quantity);
        await pool.query("UPDATE gm_products SET data = $1::jsonb WHERE id = $2", [
          JSON.stringify({ ...prod, stock: nextStock }),
          prod.id,
        ]);
      }
    }
    return;
  }

  const db = readLocalDb();
  db.products = db.products.map((prod) => {
    const qty = items
      .filter((ci) => ci.productId === prod.id)
      .reduce((s, ci) => s + ci.quantity, 0);
    if (qty <= 0) return prod;
    return { ...prod, stock: Math.max(0, prod.stock + direction * qty) };
  });
  writeLocalDb(db);
}

export async function dbCreateOrder(payload: {
  customerName: string;
  phone: string;
  email?: string;
  address: string;
  deliveryZone: "inside-dhaka" | "sub-dhaka" | "outside-dhaka";
  deliveryCharge: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paidAt?: string;
  trxId?: string;
  couponCode?: string;
  discountAmount: number;
  items: CartItem[];
  ownerKey?: string;
}): Promise<Order> {
  const subtotal = payload.items.reduce((sum, it) => sum + it.price * it.quantity, 0);
  const total = Math.max(0, subtotal - payload.discountAmount + payload.deliveryCharge);
  const shortCode = `${Date.now().toString().slice(-4)}${Math.floor(10 + Math.random() * 89)}`;
  const newOrder: Order = {
    id: `GM-2026-${shortCode}`,
    createdAt: new Date().toISOString(),
    customerName: payload.customerName.trim(),
    phone: payload.phone.trim(),
    email: payload.email?.trim() || undefined,
    address: payload.address.trim(),
    deliveryZone: payload.deliveryZone,
    deliveryCharge: payload.deliveryCharge,
    paymentMethod: payload.paymentMethod,
    paymentStatus: payload.paymentStatus,
    paidAt: payload.paidAt,
    trxId: payload.trxId,
    couponCode: payload.couponCode,
    discountAmount: payload.discountAmount,
    subtotal,
    total,
    status: payload.paymentStatus === "Paid" ? "Confirmed" : "Pending",
    items: payload.items,
  };

  const pool = getPool();
  if (pool) {
    await ensurePgReady(pool);
    await pool.query(
      `INSERT INTO gm_orders (
        id, customer_name, phone, email, address, delivery_zone, delivery_charge,
        payment_method, payment_status, paid_at, trx_id, coupon_code,
        discount_amount, subtotal, total, status, items, created_at
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17::jsonb,$18)`,
      [
        newOrder.id,
        newOrder.customerName,
        newOrder.phone,
        newOrder.email || null,
        newOrder.address,
        newOrder.deliveryZone,
        newOrder.deliveryCharge,
        newOrder.paymentMethod,
        newOrder.paymentStatus,
        newOrder.paidAt || null,
        newOrder.trxId || null,
        newOrder.couponCode || null,
        newOrder.discountAmount,
        newOrder.subtotal,
        newOrder.total,
        newOrder.status,
        JSON.stringify(newOrder.items),
        newOrder.createdAt,
      ]
    );
  } else {
    const db = readLocalDb();
    db.orders = [newOrder, ...db.orders];
    writeLocalDb(db);
  }

  await adjustStockForItems(newOrder.items, -1);

  if (payload.ownerKey && newOrder.address) {
    const zoneLabel =
      newOrder.deliveryZone === "inside-dhaka"
        ? "Home (Dhaka)"
        : newOrder.deliveryZone === "sub-dhaka"
        ? "Sub-Dhaka"
        : "Delivery Address";
    await dbAddAddress(payload.ownerKey, {
      label: zoneLabel,
      fullName: newOrder.customerName,
      phone: newOrder.phone,
      address: newOrder.address,
      zone: newOrder.deliveryZone,
    });
  }

  return newOrder;
}

export async function dbUpdateOrderStatus(
  orderId: string,
  status: OrderStatus
): Promise<Order | null> {
  const target = await dbGetOrderById(orderId);
  if (!target) return null;

  const wasInactive = target.status === "Cancelled" || target.status === "Returned";
  const becomingInactive = status === "Cancelled" || status === "Returned";

  if (!wasInactive && becomingInactive) {
    await adjustStockForItems(target.items, 1);
  } else if (wasInactive && !becomingInactive) {
    await adjustStockForItems(target.items, -1);
  }

  const nextPayStatus: PaymentStatus =
    status === "Delivered"
      ? "Paid"
      : becomingInactive && target.paymentStatus === "Paid"
      ? "Refunded"
      : target.paymentStatus;

  const updated: Order = { ...target, status, paymentStatus: nextPayStatus };

  const pool = getPool();
  if (pool) {
    await ensurePgReady(pool);
    await pool.query(
      "UPDATE gm_orders SET status = $1, payment_status = $2 WHERE id = $3",
      [status, nextPayStatus, target.id]
    );
    return updated;
  }

  const db = readLocalDb();
  db.orders = db.orders.map((o) => (o.id === target.id ? updated : o));
  writeLocalDb(db);
  return updated;
}

export async function dbDeleteOrder(orderId: string): Promise<void> {
  const pool = getPool();
  if (pool) {
    await ensurePgReady(pool);
    await pool.query("DELETE FROM gm_orders WHERE id = $1", [orderId]);
    return;
  }
  const db = readLocalDb();
  db.orders = db.orders.filter((o) => o.id !== orderId);
  writeLocalDb(db);
}

// ==================== REVIEWS ====================
export async function dbGetReviews(): Promise<ProductReview[]> {
  const pool = getPool();
  if (pool) {
    const cached = globalForDb.__gmReviewsCache;
    if (cached && cached.expiresAt > Date.now()) {
      return cached.value;
    }
    await ensurePgReady(pool);
    const res = await pool.query<{
      id: string;
      product_id: string;
      author: string;
      rating: number;
      comment: string;
      verified_purchase: boolean;
      created_at: Date | string;
    }>("SELECT id, product_id, author, rating, comment, verified_purchase, created_at FROM gm_reviews ORDER BY created_at DESC");
    const rows = res.rows.map((r) => ({
      id: r.id,
      productId: r.product_id,
      author: r.author,
      rating: Number(r.rating),
      comment: r.comment,
      verifiedPurchase: r.verified_purchase,
      createdAt: r.created_at instanceof Date ? r.created_at.toISOString() : String(r.created_at),
    }));
    globalForDb.__gmReviewsCache = { value: rows, expiresAt: Date.now() + CATALOG_CACHE_TTL_MS };
    return rows;
  }
  return readLocalDb().reviews;
}

export async function dbAddReview(params: {
  productId: string;
  author: string;
  rating: number;
  comment: string;
  verifiedPurchase?: boolean;
}): Promise<ProductReview> {
  const created: ProductReview = {
    id: `rev_${Date.now().toString(36)}_${crypto.randomBytes(2).toString("hex")}`,
    productId: params.productId,
    author: params.author.trim() || "Verified Shopper",
    rating: Math.min(5, Math.max(1, Math.round(params.rating))),
    comment: params.comment.trim(),
    verifiedPurchase: params.verifiedPurchase ?? true,
    createdAt: new Date().toISOString(),
  };

  const pool = getPool();
  if (pool) {
    await ensurePgReady(pool);
    await pool.query(
      `INSERT INTO gm_reviews (id, product_id, author, rating, comment, verified_purchase, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        created.id,
        created.productId,
        created.author,
        created.rating,
        created.comment,
        Boolean(created.verifiedPurchase),
        created.createdAt,
      ]
    );
    const prodRes = await pool.query<{ data: Product }>(
      "SELECT data FROM gm_products WHERE id = $1",
      [created.productId]
    );
    if (prodRes.rows[0]) {
      const p = prodRes.rows[0].data;
      const nextReviews = p.reviews + 1;
      const nextRating = Number(((p.rating * p.reviews + created.rating) / nextReviews).toFixed(1));
      await pool.query("UPDATE gm_products SET data = $1::jsonb WHERE id = $2", [
        JSON.stringify({ ...p, reviews: nextReviews, rating: nextRating }),
        p.id,
      ]);
    }
    invalidateCatalogCache();
    return created;
  }

  const db = readLocalDb();
  db.reviews = [created, ...db.reviews];
  db.products = db.products.map((p) => {
    if (p.id !== created.productId) return p;
    const nextReviews = p.reviews + 1;
    const nextRating = Number(((p.rating * p.reviews + created.rating) / nextReviews).toFixed(1));
    return { ...p, reviews: nextReviews, rating: nextRating };
  });
  writeLocalDb(db);
  return created;
}

// ==================== CONTACT MESSAGES ====================
export async function dbGetMessages(): Promise<ContactMessage[]> {
  const pool = getPool();
  if (pool) {
    await ensurePgReady(pool);
    const res = await pool.query<{
      id: string;
      name: string;
      phone: string;
      message: string;
      status: "New" | "Resolved";
      created_at: Date | string;
    }>("SELECT * FROM gm_messages ORDER BY created_at DESC");
    return res.rows.map((r) => ({
      id: r.id,
      name: r.name,
      phone: r.phone,
      message: r.message,
      status: r.status,
      createdAt: r.created_at instanceof Date ? r.created_at.toISOString() : String(r.created_at),
    }));
  }
  return readLocalDb().messages;
}

export async function dbAddMessage(msg: {
  name: string;
  phone: string;
  message: string;
}): Promise<ContactMessage> {
  const created: ContactMessage = {
    id: `msg_${Date.now().toString(36)}_${crypto.randomBytes(2).toString("hex")}`,
    name: msg.name.trim(),
    phone: msg.phone.trim(),
    message: msg.message.trim(),
    createdAt: new Date().toISOString(),
    status: "New",
  };

  const pool = getPool();
  if (pool) {
    await ensurePgReady(pool);
    await pool.query(
      `INSERT INTO gm_messages (id, name, phone, message, status, created_at)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [created.id, created.name, created.phone, created.message, created.status, created.createdAt]
    );
    return created;
  }

  const db = readLocalDb();
  db.messages = [created, ...db.messages];
  writeLocalDb(db);
  return created;
}

export async function dbToggleMessageStatus(id: string): Promise<ContactMessage | null> {
  const pool = getPool();
  if (pool) {
    await ensurePgReady(pool);
    const res = await pool.query<{ status: "New" | "Resolved" }>(
      "SELECT status FROM gm_messages WHERE id = $1",
      [id]
    );
    if (!res.rows[0]) return null;
    const nextStatus = res.rows[0].status === "New" ? "Resolved" : "New";
    const updated = await pool.query<{
      id: string;
      name: string;
      phone: string;
      message: string;
      status: "New" | "Resolved";
      created_at: Date | string;
    }>("UPDATE gm_messages SET status = $1 WHERE id = $2 RETURNING *", [nextStatus, id]);
    const r = updated.rows[0];
    return {
      id: r.id,
      name: r.name,
      phone: r.phone,
      message: r.message,
      status: r.status,
      createdAt: r.created_at instanceof Date ? r.created_at.toISOString() : String(r.created_at),
    };
  }

  const db = readLocalDb();
  let next: ContactMessage | null = null;
  db.messages = db.messages.map((m) => {
    if (m.id !== id) return m;
    next = { ...m, status: m.status === "New" ? "Resolved" : "New" };
    return next;
  });
  writeLocalDb(db);
  return next;
}

export async function dbDeleteMessage(id: string): Promise<void> {
  const pool = getPool();
  if (pool) {
    await ensurePgReady(pool);
    await pool.query("DELETE FROM gm_messages WHERE id = $1", [id]);
    return;
  }
  const db = readLocalDb();
  db.messages = db.messages.filter((m) => m.id !== id);
  writeLocalDb(db);
}
