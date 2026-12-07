"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef,
} from "react";
import {
  CATEGORIES,
  Category,
  CartItem,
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
} from "@/data/catalog";

export interface UserProfile {
  id?: string;
  name: string;
  phone: string;
  email: string;
  verified?: boolean;
  provider?: "password" | "phone" | "google" | "facebook";
  joinedAt?: string;
  points?: number;
  gender?: string;
}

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

export interface AuthResult {
  ok: boolean;
  error?: string;
}

export interface ProductMutationResult {
  ok: boolean;
  error?: string;
  product?: Product;
}

interface PendingCartAction {
  product: Product;
  variant?: string;
  quantity: number;
  goToCheckout?: boolean;
}

interface PlaceOrderPayload {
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
}

interface StoreContextType {
  dbHealth: DbHealthInfo | null;
  refreshFromServer: (options?: { scope?: "full" | "session" }) => Promise<void>;

  categories: Category[];
  addCategory: (payload: {
    name: string;
    bnName?: string;
    accentColor?: string;
    image?: string;
    subcategories?: string[];
  }) => Promise<{ ok: boolean; error?: string; category?: Category }>;
  updateCategory: (
    slug: string,
    patch: { name?: string; bnName?: string; accentColor?: string; image?: string }
  ) => Promise<void>;
  deleteCategory: (slug: string) => Promise<void>;
  addSubcategory: (categorySlug: string, name: string) => Promise<void>;
  removeSubcategory: (categorySlug: string, name: string) => Promise<void>;

  products: Product[];
  addProduct: (product: Omit<Product, "id">) => Promise<ProductMutationResult>;
  updateProduct: (
    id: string,
    patch: Partial<Product>
  ) => Promise<ProductMutationResult>;
  deleteProduct: (id: string) => Promise<void>;
  duplicateProduct: (id: string) => Promise<void>;
  resetDefaultProducts: () => Promise<void>;

  cart: CartItem[];
  cartCount: number;
  cartTotal: number;
  addToCart: (
    product: Product,
    variant?: string,
    quantity?: number,
    options?: { goToCheckout?: boolean }
  ) => boolean;
  removeFromCart: (productId: string, variant: string) => void;
  updateQuantity: (productId: string, variant: string, quantity: number) => void;
  clearCart: () => void;

  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;

  reviews: ProductReview[];
  getProductReviews: (productId: string) => ProductReview[];
  addProductReview: (
    productId: string,
    author: string,
    rating: number,
    comment: string
  ) => Promise<void>;

  addresses: SavedAddress[];
  addAddress: (addr: Omit<SavedAddress, "id">) => Promise<void>;
  deleteAddress: (id: string) => Promise<void>;

  contactMessages: ContactMessage[];
  addContactMessage: (msg: {
    name: string;
    phone: string;
    message: string;
  }) => Promise<void>;
  toggleMessageStatus: (id: string) => Promise<void>;
  deleteContactMessage: (id: string) => Promise<void>;

  orders: Order[];
  placeOrder: (payload: PlaceOrderPayload) => Promise<Order | null>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  cancelOrder: (orderId: string) => Promise<void>;
  deleteOrder: (orderId: string) => Promise<void>;
  findOrderById: (orderId: string) => Order | undefined;

  quickViewProduct: Product | null;
  setQuickViewProduct: (product: Product | null) => void;

  user: UserProfile | null;
  customers: UserProfile[];
  loginUser: (profile: UserProfile) => Promise<void>;
  logoutUser: () => Promise<void>;
  updateUserProfile: (patch: Partial<UserProfile>) => Promise<void>;
  registerAccount: (payload: {
    name: string;
    phone: string;
    email?: string;
    password: string;
    verified?: boolean;
  }) => Promise<AuthResult>;
  authenticateWithPassword: (
    identifier: string,
    password: string
  ) => Promise<AuthResult>;
  authenticateWithOtp: (sessionToken: string) => Promise<AuthResult>;
  checkAccountExists: (
    channel: "phone" | "email",
    destination: string
  ) => Promise<boolean>;
  resetAccountPassword: (
    sessionToken: string,
    newPassword: string,
    options?: { autoLogin?: boolean }
  ) => Promise<AuthResult>;
  adminResetCustomerPassword: (
    identifier: string,
    newPassword: string
  ) => Promise<AuthResult>;
  deleteCustomerAccount: (phone: string) => Promise<void>;

  authModalMode: "login" | "signup" | null;
  authPromptMessage: string | null;
  consumePendingCheckoutRedirect: () => boolean;
  openAuthModal: (mode: "login" | "signup", promptMsg?: string) => void;
  closeAuthModal: () => void;

  toastMessage: string | null;
  showToast: (msg: string) => void;

  mobileDrawerOpen: boolean;
  setMobileDrawerOpen: (open: boolean) => void;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

const LOCAL_PREF_KEYS = {
  CART: "gigamart_bd_cart_v3",
  WISHLIST: "gigamart_bd_wishlist_v2",
};

export function StoreProvider({
  children,
  initialCategories,
  initialProducts,
  initialReviews,
  initialDbHealth,
}: {
  children: React.ReactNode;
  initialCategories?: Category[];
  initialProducts?: Product[];
  initialReviews?: ProductReview[];
  initialDbHealth?: DbHealthInfo | null;
}) {
  const [dbHealth, setDbHealth] = useState<DbHealthInfo | null>(
    initialDbHealth ?? null
  );
  const [categories, setCategories] = useState<Category[]>(
    initialCategories && initialCategories.length > 0
      ? initialCategories
      : CATEGORIES
  );
  const [products, setProducts] = useState<Product[]>(
    initialProducts && initialProducts.length > 0
      ? initialProducts
      : INITIAL_PRODUCTS
  );
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [reviews, setReviews] = useState<ProductReview[]>(
    initialReviews ?? INITIAL_REVIEWS
  );
  const [addresses, setAddresses] = useState<SavedAddress[]>([]);
  const [contactMessages, setContactMessages] = useState<ContactMessage[]>([]);
  const [customers, setCustomers] = useState<UserProfile[]>([]);
  const [user, setUser] = useState<UserProfile | null>(null);

  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [authModalMode, setAuthModalMode] = useState<"login" | "signup" | null>(
    null
  );
  const [authPromptMessage, setAuthPromptMessage] = useState<string | null>(
    null
  );
  const pendingCartRef = useRef<PendingCartAction | null>(null);
  const pendingCheckoutRedirectRef = useRef<boolean>(false);

  const [localHydrated, setLocalHydrated] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 3400);
    return () => clearTimeout(t);
  }, [toastMessage]);

  const refreshFromServer = useCallback(async (options?: { scope?: "full" | "session" }) => {
    try {
      const scope = options?.scope || "full";
      const url = scope === "session" ? "/api/store/bootstrap?scope=session" : "/api/store/bootstrap";
      const res = await fetch(url, {
        method: "GET",
        cache: "no-store",
      });
      if (!res.ok) return;
      const data = await res.json();
      if (!data.ok) return;
      if (Array.isArray(data.categories) && data.categories.length > 0) {
        setCategories(data.categories);
      }
      if (Array.isArray(data.products) && data.products.length > 0) {
        setProducts(data.products);
      }
      if (Array.isArray(data.reviews)) setReviews(data.reviews);
      if (Array.isArray(data.orders)) setOrders(data.orders);
      if (Array.isArray(data.addresses)) setAddresses(data.addresses);
      if (Array.isArray(data.customers)) setCustomers(data.customers);
      if (Array.isArray(data.contactMessages)) {
        setContactMessages(data.contactMessages);
      }
      setUser(data.user || null);
      if (data.dbHealth) setDbHealth(data.dbHealth);
    } catch {
      // Keep UI responsive even during brief offline hiccups
    }
  }, []);

  // Hydrate cart/wishlist from browser storage + live session from server (avoiding duplicate full catalog download when SSR already loaded it)
  const hadInitialLiveDb = Boolean(initialDbHealth?.connected);
  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      try {
        const savedCart = localStorage.getItem(LOCAL_PREF_KEYS.CART);
        if (savedCart) setCart(JSON.parse(savedCart));
        const savedWishlist = localStorage.getItem(LOCAL_PREF_KEYS.WISHLIST);
        if (savedWishlist) setWishlist(JSON.parse(savedWishlist));
      } catch {}
      setLocalHydrated(true);
      void refreshFromServer({ scope: hadInitialLiveDb ? "session" : "full" });
    });
    return () => {
      active = false;
    };
  }, [refreshFromServer, hadInitialLiveDb]);

  useEffect(() => {
    if (!localHydrated) return;
    try {
      localStorage.setItem(LOCAL_PREF_KEYS.CART, JSON.stringify(cart));
      localStorage.setItem(LOCAL_PREF_KEYS.WISHLIST, JSON.stringify(wishlist));
    } catch {}
  }, [cart, wishlist, localHydrated]);

  const openAuthModal = useCallback(
    (mode: "login" | "signup", promptMsg?: string) => {
      setAuthPromptMessage(promptMsg || null);
      setAuthModalMode(mode);
    },
    []
  );

  const closeAuthModal = useCallback(() => {
    setAuthModalMode(null);
    setAuthPromptMessage(null);
  }, []);

  const consumePendingCheckoutRedirect = useCallback(() => {
    const val = pendingCheckoutRedirectRef.current;
    pendingCheckoutRedirectRef.current = false;
    return val;
  }, []);

  const appendItemToCart = useCallback(
    (product: Product, variant?: string, quantity = 1) => {
      const chosenVariant = variant || product.variants[0] || "Standard";
      setCart((prev) => {
        const idx = prev.findIndex(
          (i) => i.productId === product.id && i.variant === chosenVariant
        );
        if (idx > -1) {
          const updated = [...prev];
          updated[idx] = {
            ...updated[idx],
            quantity: updated[idx].quantity + quantity,
          };
          return updated;
        }
        return [
          ...prev,
          {
            productId: product.id,
            slug: product.slug,
            title: product.title,
            bnTitle: product.bnTitle,
            brand: product.brand,
            price: product.price,
            oldPrice: product.oldPrice,
            image: product.image,
            variant: chosenVariant,
            quantity,
          },
        ];
      });
    },
    []
  );

  const flushPendingCartOnAuth = useCallback(() => {
    const pending = pendingCartRef.current;
    if (!pending) return;
    pendingCartRef.current = null;
    appendItemToCart(pending.product, pending.variant, pending.quantity);
    if (pending.goToCheckout) {
      pendingCheckoutRedirectRef.current = true;
    }
  }, [appendItemToCart]);

  const addToCart = useCallback(
    (
      product: Product,
      variant?: string,
      quantity = 1,
      options?: { goToCheckout?: boolean }
    ): boolean => {
      if (!user) {
        pendingCartRef.current = {
          product,
          variant,
          quantity,
          goToCheckout: options?.goToCheckout,
        };
        setAuthPromptMessage(
          options?.goToCheckout
            ? "অর্ডার করতে অনুগ্রহ করে লগইন অথবা নতুন অ্যাকাউন্ট তৈরি করুন (Sign in or Create Account to place your order)"
            : "কার্টে পণ্য যোগ করতে অনুগ্রহ করে লগইন অথবা নতুন অ্যাকাউন্ট তৈরি করুন (Sign in or Create Account to add to cart)"
        );
        setAuthModalMode("login");
        showToast("কার্টে যোগ করতে প্রথমে লগইন বা অ্যাকাউন্ট তৈরি করুন।");
        return false;
      }

      appendItemToCart(product, variant, quantity);
      showToast(`"${product.title}" কার্টে যোগ হয়েছে!`);
      return true;
    },
    [user, appendItemToCart, showToast]
  );

  const removeFromCart = useCallback(
    (productId: string, variant: string) => {
      setCart((prev) =>
        prev.filter((i) => !(i.productId === productId && i.variant === variant))
      );
      showToast("পণ্যটি কার্ট থেকে সরানো হয়েছে।");
    },
    [showToast]
  );

  const updateQuantity = useCallback(
    (productId: string, variant: string, quantity: number) => {
      if (quantity <= 0) {
        setCart((prev) =>
          prev.filter((i) => !(i.productId === productId && i.variant === variant))
        );
        return;
      }
      setCart((prev) =>
        prev.map((i) =>
          i.productId === productId && i.variant === variant
            ? { ...i, quantity }
            : i
        )
      );
    },
    []
  );

  const clearCart = useCallback(() => setCart([]), []);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const toggleWishlist = useCallback(
    (productId: string) => {
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        showToast(
          exists
            ? "উইশলিস্ট থেকে সরানো হয়েছে।"
            : "উইশলিস্টে সংরক্ষিত হয়েছে!"
        );
        return exists
          ? prev.filter((id) => id !== productId)
          : [productId, ...prev];
      });
    },
    [showToast]
  );

  const isWishlisted = useCallback(
    (productId: string) => wishlist.includes(productId),
    [wishlist]
  );

  // ==================== DATABASE-BACKED CATEGORIES & SUBCATEGORIES ====================
  const addCategory = useCallback(
    async (payload: {
      name: string;
      bnName?: string;
      accentColor?: string;
      image?: string;
      subcategories?: string[];
    }): Promise<{ ok: boolean; error?: string; category?: Category }> => {
      try {
        const res = await fetch("/api/categories", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json().catch(() => ({ ok: false, error: `Server error (${res.status})` }));
        if (res.ok && data.ok && Array.isArray(data.categories)) {
          setCategories(data.categories);
          showToast(`নতুন ক্যাটাগরি "${data.category?.name || payload.name}" যোগ করা হয়েছে!`);
          return { ok: true, category: data.category };
        }
        const errMsg = data.error || "Unable to create category.";
        showToast(errMsg);
        return { ok: false, error: errMsg };
      } catch {
        const msg = "Network error while creating category.";
        showToast(msg);
        return { ok: false, error: msg };
      }
    },
    [showToast]
  );

  const updateCategory = useCallback(
    async (
      slug: string,
      patch: { name?: string; bnName?: string; accentColor?: string; image?: string }
    ) => {
      const res = await fetch("/api/categories", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, ...patch }),
      });
      const data = await res.json().catch(() => ({ ok: false }));
      if (res.ok && data.ok && Array.isArray(data.categories)) {
        setCategories(data.categories);
        showToast("Category updated!");
      }
    },
    [showToast]
  );

  const deleteCategory = useCallback(
    async (slug: string) => {
      const res = await fetch("/api/categories", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug }),
      });
      const data = await res.json().catch(() => ({ ok: false }));
      if (res.ok && data.ok && Array.isArray(data.categories)) {
        setCategories(data.categories);
        showToast("Category deleted.");
      }
    },
    [showToast]
  );

  const addSubcategory = useCallback(
    async (categorySlug: string, name: string) => {
      const cleaned = name.trim();
      if (!cleaned) return;
      const res = await fetch("/api/categories/subcategories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ categorySlug, name: cleaned }),
      });
      const data = await res.json();
      if (res.ok && data.ok && Array.isArray(data.categories)) {
        setCategories(data.categories);
        showToast(`Subcategory "${cleaned}" added!`);
      } else {
        showToast(data.error || "Unable to add subcategory.");
      }
    },
    [showToast]
  );

  const removeSubcategory = useCallback(
    async (categorySlug: string, name: string) => {
      const res = await fetch("/api/categories/subcategories", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ categorySlug, name }),
      });
      const data = await res.json();
      if (res.ok && data.ok && Array.isArray(data.categories)) {
        setCategories(data.categories);
        showToast(`Subcategory "${name}" removed.`);
      } else {
        showToast(data.error || "Unable to remove subcategory.");
      }
    },
    [showToast]
  );

  // ==================== DATABASE-BACKED REVIEWS ====================
  const getProductReviews = useCallback(
    (productId: string) => reviews.filter((r) => r.productId === productId),
    [reviews]
  );

  const addProductReview = useCallback(
    async (
      productId: string,
      author: string,
      rating: number,
      comment: string
    ) => {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, author, rating, comment }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        if (data.review) setReviews((prev) => [data.review, ...prev]);
        if (Array.isArray(data.products)) setProducts(data.products);
        showToast("আপনার রিভিউ সফলভাবে প্রকাশিত হয়েছে!");
      }
    },
    [showToast]
  );

  // ==================== DATABASE-BACKED ADDRESSES ====================
  const addAddress = useCallback(
    async (addr: Omit<SavedAddress, "id">) => {
      const res = await fetch("/api/addresses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(addr),
      });
      const data = await res.json();
      if (res.ok && data.ok && Array.isArray(data.addresses)) {
        setAddresses(data.addresses);
        showToast("নতুন ডেলিভারি ঠিকানা সংরক্ষিত হয়েছে!");
      } else {
        showToast(data.error || "Unable to save address.");
      }
    },
    [showToast]
  );

  const deleteAddress = useCallback(
    async (id: string) => {
      const res = await fetch("/api/addresses", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const data = await res.json();
      if (res.ok && data.ok && Array.isArray(data.addresses)) {
        setAddresses(data.addresses);
        showToast("ঠিকানাটি মুছে ফেলা হয়েছে।");
      }
    },
    [showToast]
  );

  // ==================== DATABASE-BACKED MESSAGES ====================
  const addContactMessage = useCallback(
    async (msg: { name: string; phone: string; message: string }) => {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(msg),
      });
      const data = await res.json();
      if (res.ok && data.ok && data.message) {
        setContactMessages((prev) => [data.message, ...prev]);
        showToast(
          "আপনার বার্তা পাঠানো হয়েছে! আমাদের টিম শীঘ্রই যোগাযোগ করবে।"
        );
      }
    },
    [showToast]
  );

  const toggleMessageStatus = useCallback(
    async (id: string) => {
      const res = await fetch("/api/messages", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const data = await res.json();
      if (res.ok && data.ok && data.message) {
        setContactMessages((prev) =>
          prev.map((m) => (m.id === id ? data.message : m))
        );
        showToast("Message status updated.");
      }
    },
    [showToast]
  );

  const deleteContactMessage = useCallback(
    async (id: string) => {
      const res = await fetch("/api/messages", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      if (res.ok) {
        setContactMessages((prev) => prev.filter((m) => m.id !== id));
        showToast("Message deleted.");
      }
    },
    [showToast]
  );

  // ==================== DATABASE-BACKED PRODUCTS ====================
  const addProduct = useCallback(
    async (productData: Omit<Product, "id">): Promise<ProductMutationResult> => {
      try {
        const res = await fetch("/api/products", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(productData),
        });
        if (res.status === 413) {
          const msg = "Product photos are too large. Please use smaller images or fewer gallery photos.";
          showToast(msg);
          return { ok: false, error: msg };
        }
        const data = await res.json().catch(() => ({ ok: false, error: `Server error (${res.status})` }));
        if (res.ok && data.ok && data.product) {
          setProducts((prev) => [data.product, ...prev]);
          if (Array.isArray(data.categories)) setCategories(data.categories);
          showToast(`নতুন পণ্য "${data.product.title}" ডাটাবেসে যোগ করা হয়েছে!`);
          return { ok: true, product: data.product };
        }
        const errMsg = data.error || "Unable to add product. Please verify admin login.";
        showToast(errMsg);
        return { ok: false, error: errMsg };
      } catch {
        const msg = "Network error while saving product to database.";
        showToast(msg);
        return { ok: false, error: msg };
      }
    },
    [showToast]
  );

  const updateProduct = useCallback(
    async (
      id: string,
      patch: Partial<Product>
    ): Promise<ProductMutationResult> => {
      try {
        const res = await fetch(`/api/products/${encodeURIComponent(id)}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(patch),
        });
        if (res.status === 413) {
          const msg = "Product photos are too large. Please use smaller images or fewer gallery photos.";
          showToast(msg);
          return { ok: false, error: msg };
        }
        const data = await res.json().catch(() => ({ ok: false, error: `Server error (${res.status})` }));
        if (res.ok && data.ok && data.product) {
          setProducts((prev) =>
            prev.map((p) => (p.id === id ? data.product : p))
          );
          if (Array.isArray(data.categories)) setCategories(data.categories);
          showToast("পণ্যের তথ্য ডাটাবেসে আপডেট হয়েছে!");
          return { ok: true, product: data.product };
        }
        const errMsg = data.error || "Unable to update product.";
        showToast(errMsg);
        return { ok: false, error: errMsg };
      } catch {
        const msg = "Network error while updating product in database.";
        showToast(msg);
        return { ok: false, error: msg };
      }
    },
    [showToast]
  );

  const deleteProduct = useCallback(
    async (id: string) => {
      const res = await fetch(`/api/products/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setProducts((prev) => prev.filter((p) => p.id !== id));
        showToast("পণ্যটি ক্যাটালগ থেকে মুছে ফেলা হয়েছে।");
      }
    },
    [showToast]
  );

  const duplicateProduct = useCallback(
    async (id: string) => {
      const target = products.find((p) => p.id === id);
      if (!target) return;
      const { id: _unusedId, ...rest } = target;
      void _unusedId;
      await addProduct({
        ...rest,
        slug: `${rest.slug}-copy-${Date.now().toString().slice(-4)}`,
        title: `${rest.title} (Copy)`,
      });
    },
    [products, addProduct]
  );

  const resetDefaultProducts = useCallback(async () => {
    const res = await fetch("/api/products", { method: "PUT" });
    const data = await res.json();
    if (res.ok && data.ok) {
      if (Array.isArray(data.products)) setProducts(data.products);
      if (Array.isArray(data.categories)) setCategories(data.categories);
      showToast("Default 50-product catalog & subcategories restored in database!");
    }
  }, [showToast]);

  // ==================== DATABASE-BACKED ORDERS ====================
  const placeOrder = useCallback(
    async (payload: PlaceOrderPayload): Promise<Order | null> => {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...payload,
          items: [...cart],
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok || !data.order) {
        showToast(data.error || "অর্ডার সম্পন্ন করা যায়নি। আবার চেষ্টা করুন।");
        return null;
      }
      setOrders((prev) => [data.order, ...prev]);
      if (Array.isArray(data.products)) setProducts(data.products);
      if (Array.isArray(data.addresses)) setAddresses(data.addresses);
      setCart([]);
      showToast(`অর্ডার সফল! Order ID: ${data.order.id}`);
      return data.order as Order;
    },
    [cart, showToast]
  );

  const updateOrderStatus = useCallback(
    async (orderId: string, status: OrderStatus) => {
      const res = await fetch(`/api/orders/${encodeURIComponent(orderId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (res.ok && data.ok && data.order) {
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId ? data.order : o))
        );
        if (Array.isArray(data.products)) setProducts(data.products);
        showToast(`Order ${orderId} moved to ${status}`);
      } else {
        showToast(data.error || "Failed to update order status.");
      }
    },
    [showToast]
  );

  const cancelOrder = useCallback(
    async (orderId: string) => {
      await updateOrderStatus(orderId, "Cancelled");
    },
    [updateOrderStatus]
  );

  const deleteOrder = useCallback(
    async (orderId: string) => {
      const res = await fetch(`/api/orders/${encodeURIComponent(orderId)}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setOrders((prev) => prev.filter((o) => o.id !== orderId));
        showToast(`Order ${orderId} deleted from database.`);
      }
    },
    [showToast]
  );

  const findOrderById = useCallback(
    (orderId: string) => {
      const cleaned = orderId.trim().toUpperCase();
      return orders.find((o) => o.id.toUpperCase() === cleaned);
    },
    [orders]
  );

  // ==================== DATABASE-BACKED CUSTOMER AUTH ====================
  const loginUser = useCallback(
    async (profile: UserProfile) => {
      const res = await fetch("/api/auth/social", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
      });
      const data = await res.json();
      if (res.ok && data.ok && data.user) {
        setUser(data.user);
        if (Array.isArray(data.orders)) setOrders(data.orders);
        if (Array.isArray(data.addresses)) setAddresses(data.addresses);
        setAuthModalMode(null);
        setAuthPromptMessage(null);
        flushPendingCartOnAuth();
        showToast(`স্বাগতম, ${data.user.name}!`);
      }
    },
    [flushPendingCartOnAuth, showToast]
  );

  const logoutUser = useCallback(async () => {
    try {
      await fetch("/api/auth/me", { method: "DELETE" });
    } catch {}
    setUser(null);
    setAddresses([]);
    setOrders([]);
    pendingCartRef.current = null;
    pendingCheckoutRedirectRef.current = false;
    showToast("লগআউট সম্পন্ন হয়েছে।");
  }, [showToast]);

  const updateUserProfile = useCallback(
    async (patch: Partial<UserProfile>) => {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const data = await res.json();
      if (res.ok && data.ok && data.user) {
        setUser(data.user);
        showToast("প্রোফাইল সফলভাবে আপডেট হয়েছে!");
      }
    },
    [showToast]
  );

  const registerAccount = useCallback(
    async (payload: {
      name: string;
      phone: string;
      email?: string;
      password: string;
      verified?: boolean;
    }): Promise<AuthResult> => {
      try {
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok || !data.ok) {
          return { ok: false, error: data.error || "Unable to create account." };
        }
        setUser(data.user);
        setOrders(data.orders || []);
        setAddresses(data.addresses || []);
        setAuthModalMode(null);
        setAuthPromptMessage(null);
        flushPendingCartOnAuth();
        showToast(
          `অ্যাকাউন্ট তৈরি সফল! স্বাগতম ${data.user.name} (+200 Welcome Points)`
        );
        return { ok: true };
      } catch {
        return { ok: false, error: "Network error while creating account." };
      }
    },
    [flushPendingCartOnAuth, showToast]
  );

  const authenticateWithPassword = useCallback(
    async (identifier: string, password: string): Promise<AuthResult> => {
      try {
        const res = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ identifier, password }),
        });
        const data = await res.json();
        if (!res.ok || !data.ok) {
          return { ok: false, error: data.error || "Sign in failed." };
        }
        setUser(data.user);
        setOrders(data.orders || []);
        setAddresses(data.addresses || []);
        setAuthModalMode(null);
        setAuthPromptMessage(null);
        flushPendingCartOnAuth();
        showToast(`স্বাগতম ফিরে আসার জন্য, ${data.user.name}!`);
        return { ok: true };
      } catch {
        return { ok: false, error: "Network error while signing in." };
      }
    },
    [flushPendingCartOnAuth, showToast]
  );

  const authenticateWithOtp = useCallback(
    async (sessionToken: string): Promise<AuthResult> => {
      try {
        const res = await fetch("/api/auth/otp-login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionToken }),
        });
        const data = await res.json();
        if (!res.ok || !data.ok) {
          return { ok: false, error: data.error || "OTP login failed." };
        }
        setUser(data.user);
        setOrders(data.orders || []);
        setAddresses(data.addresses || []);
        setAuthModalMode(null);
        setAuthPromptMessage(null);
        flushPendingCartOnAuth();
        showToast(
          data.isNew
            ? "OTP লগইন সফল! +200 Welcome Points যোগ হয়েছে"
            : `OTP ভেরিফাইড! স্বাগতম, ${data.user.name}`
        );
        return { ok: true };
      } catch {
        return { ok: false, error: "Network error during OTP login." };
      }
    },
    [flushPendingCartOnAuth, showToast]
  );

  const checkAccountExists = useCallback(
    async (
      channel: "phone" | "email",
      destination: string
    ): Promise<boolean> => {
      try {
        const res = await fetch("/api/auth/check-account", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ channel, destination }),
        });
        const data = await res.json();
        return Boolean(data.exists);
      } catch {
        return false;
      }
    },
    []
  );

  const resetAccountPassword = useCallback(
    async (
      sessionToken: string,
      newPassword: string,
      options?: { autoLogin?: boolean }
    ): Promise<AuthResult> => {
      try {
        const res = await fetch("/api/auth/reset-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sessionToken,
            newPassword,
            autoLogin: Boolean(options?.autoLogin),
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.ok) {
          return { ok: false, error: data.error || "Unable to reset password." };
        }
        if (data.autoLoggedIn && data.user) {
          setUser(data.user);
          setOrders(data.orders || []);
          setAddresses(data.addresses || []);
          setAuthModalMode(null);
          setAuthPromptMessage(null);
          flushPendingCartOnAuth();
          showToast(
            `পাসওয়ার্ড আপডেট হয়েছে এবং লগইন সম্পন্ন হয়েছে, ${data.user.name}!`
          );
        } else {
          showToast(
            "পাসওয়ার্ড সফলভাবে পরিবর্তন হয়েছে! এখন নতুন পাসওয়ার্ড দিয়ে লগইন করুন।"
          );
        }
        return { ok: true };
      } catch {
        return { ok: false, error: "Network error while resetting password." };
      }
    },
    [flushPendingCartOnAuth, showToast]
  );

  const adminResetCustomerPassword = useCallback(
    async (identifier: string, newPassword: string): Promise<AuthResult> => {
      try {
        const res = await fetch("/api/admin/customers", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ identifier, newPassword }),
        });
        const data = await res.json();
        if (!res.ok || !data.ok) {
          return {
            ok: false,
            error: data.error || "Unable to update customer password.",
          };
        }
        showToast(
          "Customer password updated in database! Share the new temporary password securely."
        );
        return { ok: true };
      } catch {
        return { ok: false, error: "Network error." };
      }
    },
    [showToast]
  );

  const deleteCustomerAccount = useCallback(
    async (phone: string) => {
      const res = await fetch("/api/admin/customers", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        if (Array.isArray(data.customers)) setCustomers(data.customers);
        showToast("Customer account removed from database.");
      }
    },
    [showToast]
  );

  return (
    <StoreContext.Provider
      value={{
        dbHealth,
        refreshFromServer,
        categories,
        addCategory,
        updateCategory,
        deleteCategory,
        addSubcategory,
        removeSubcategory,
        products,
        addProduct,
        updateProduct,
        deleteProduct,
        duplicateProduct,
        resetDefaultProducts,
        cart,
        cartCount,
        cartTotal,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        wishlist,
        toggleWishlist,
        isWishlisted,
        reviews,
        getProductReviews,
        addProductReview,
        addresses,
        addAddress,
        deleteAddress,
        contactMessages,
        addContactMessage,
        toggleMessageStatus,
        deleteContactMessage,
        orders,
        placeOrder,
        updateOrderStatus,
        cancelOrder,
        deleteOrder,
        findOrderById,
        quickViewProduct,
        setQuickViewProduct,
        user,
        customers,
        loginUser,
        logoutUser,
        updateUserProfile,
        registerAccount,
        authenticateWithPassword,
        authenticateWithOtp,
        checkAccountExists,
        resetAccountPassword,
        adminResetCustomerPassword,
        deleteCustomerAccount,
        authModalMode,
        authPromptMessage,
        consumePendingCheckoutRedirect,
        openAuthModal,
        closeAuthModal,
        toastMessage,
        showToast,
        mobileDrawerOpen,
        setMobileDrawerOpen,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
