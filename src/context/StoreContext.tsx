"use client";

import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from "react";
import {
  CATEGORIES,
  Category,
  CartItem,
  ContactMessage,
  INITIAL_ORDERS,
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
  name: string;
  phone: string;
  email: string;
  verified?: boolean;
  provider?: "password" | "phone" | "google" | "facebook";
  joinedAt?: string;
  points?: number;
  gender?: string;
}

interface StoredAccount extends UserProfile {
  password: string;
}

export interface AuthResult {
  ok: boolean;
  error?: string;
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
  categories: Category[];
  addSubcategory: (categorySlug: string, name: string) => void;
  removeSubcategory: (categorySlug: string, name: string) => void;

  products: Product[];
  addProduct: (product: Omit<Product, "id">) => void;
  updateProduct: (id: string, patch: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  duplicateProduct: (id: string) => void;
  resetDefaultProducts: () => void;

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
  addProductReview: (productId: string, author: string, rating: number, comment: string) => void;

  addresses: SavedAddress[];
  addAddress: (addr: Omit<SavedAddress, "id">) => void;
  deleteAddress: (id: string) => void;

  contactMessages: ContactMessage[];
  addContactMessage: (msg: { name: string; phone: string; message: string }) => void;
  toggleMessageStatus: (id: string) => void;
  deleteContactMessage: (id: string) => void;

  orders: Order[];
  placeOrder: (payload: PlaceOrderPayload) => Order;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  cancelOrder: (orderId: string) => void;
  deleteOrder: (orderId: string) => void;
  findOrderById: (orderId: string) => Order | undefined;

  quickViewProduct: Product | null;
  setQuickViewProduct: (product: Product | null) => void;

  user: UserProfile | null;
  customers: UserProfile[];
  loginUser: (profile: UserProfile) => void;
  logoutUser: () => void;
  updateUserProfile: (patch: Partial<UserProfile>) => void;
  registerAccount: (payload: {
    name: string;
    phone: string;
    email?: string;
    password: string;
    verified?: boolean;
  }) => AuthResult;
  authenticateWithPassword: (identifier: string, password: string) => AuthResult;
  authenticateWithOtp: (channel: "phone" | "email", destination: string) => UserProfile;
  checkAccountExists: (channel: "phone" | "email", destination: string) => boolean;
  resetAccountPassword: (
    identifier: string,
    newPassword: string,
    options?: { autoLogin?: boolean }
  ) => AuthResult;
  adminResetCustomerPassword: (identifier: string, newPassword: string) => AuthResult;
  deleteCustomerAccount: (phone: string) => void;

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

const STORAGE_KEYS = {
  CATEGORIES: "gigamart_bd_categories_v2",
  CART: "gigamart_bd_cart_v3",
  PRODUCTS: "gigamart_bd_products_v3",
  ORDERS: "gigamart_bd_orders_v3",
  USER: "gigamart_bd_user_v3",
  ACCOUNTS: "gigamart_bd_accounts_v1",
  WISHLIST: "gigamart_bd_wishlist_v2",
  REVIEWS: "gigamart_bd_reviews_v2",
  ADDRESSES: "gigamart_bd_addresses_v3",
  MESSAGES: "gigamart_bd_messages_v1",
};

function normalizeBdPhone(raw: string): string {
  const digits = raw.replace(/[\s-]/g, "");
  if (digits.startsWith("+880")) return "0" + digits.slice(4);
  if (digits.startsWith("880")) return "0" + digits.slice(3);
  return digits;
}

function getUserOwnerKey(u: UserProfile | null): string {
  if (!u) return "";
  const normPhone = normalizeBdPhone(u.phone || "");
  if (normPhone) return normPhone;
  return (u.email || "").trim().toLowerCase();
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [categories, setCategories] = useState<Category[]>(CATEGORIES);
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [reviews, setReviews] = useState<ProductReview[]>(INITIAL_REVIEWS);
  const [addresses, setAddresses] = useState<SavedAddress[]>([]);
  const [contactMessages, setContactMessages] = useState<ContactMessage[]>([
    {
      id: "msg-welcome-1",
      name: "Nusrat Jahan",
      phone: "01819-445566",
      message: "Hello! Do you offer corporate bulk discount on ACI Pure Oil & Teer Rice?",
      createdAt: "2026-11-29T10:30:00.000Z",
      status: "New",
    },
  ]);
  const [accounts, setAccounts] = useState<StoredAccount[]>([]);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [authModalMode, setAuthModalMode] = useState<"login" | "signup" | null>(null);
  const [authPromptMessage, setAuthPromptMessage] = useState<string | null>(null);
  const pendingCartRef = useRef<PendingCartAction | null>(null);
  const pendingCheckoutRedirectRef = useRef<boolean>(false);

  const [hydrated, setHydrated] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      try {
        const savedCategories = localStorage.getItem(STORAGE_KEYS.CATEGORIES);
        if (savedCategories) {
          const parsed = JSON.parse(savedCategories);
          if (Array.isArray(parsed) && parsed.length > 0) setCategories(parsed);
        }

        const savedCart = localStorage.getItem(STORAGE_KEYS.CART);
        if (savedCart) setCart(JSON.parse(savedCart));

        const savedProducts = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
        if (savedProducts) {
          const parsed = JSON.parse(savedProducts);
          if (Array.isArray(parsed) && parsed.length > 0) setProducts(parsed);
        }

        const savedOrders = localStorage.getItem(STORAGE_KEYS.ORDERS);
        if (savedOrders) {
          const parsed = JSON.parse(savedOrders);
          if (Array.isArray(parsed) && parsed.length > 0) setOrders(parsed);
        }

        const savedWishlist = localStorage.getItem(STORAGE_KEYS.WISHLIST);
        if (savedWishlist) setWishlist(JSON.parse(savedWishlist));

        const savedReviews = localStorage.getItem(STORAGE_KEYS.REVIEWS);
        if (savedReviews) {
          const parsed = JSON.parse(savedReviews);
          if (Array.isArray(parsed) && parsed.length > 0) setReviews(parsed);
        }

        const savedAddresses = localStorage.getItem(STORAGE_KEYS.ADDRESSES);
        if (savedAddresses) {
          const parsed = JSON.parse(savedAddresses);
          if (Array.isArray(parsed)) setAddresses(parsed);
        }

        const savedMessages = localStorage.getItem(STORAGE_KEYS.MESSAGES);
        if (savedMessages) {
          const parsed = JSON.parse(savedMessages);
          if (Array.isArray(parsed)) setContactMessages(parsed);
        }

        const savedAccounts = localStorage.getItem(STORAGE_KEYS.ACCOUNTS);
        if (savedAccounts) {
          const parsed = JSON.parse(savedAccounts);
          if (Array.isArray(parsed)) {
            // Strip legacy seeded demo account while preserving all real customer accounts
            const realAccounts = parsed.filter(
              (a: StoredAccount) =>
                !(
                  a.phone === "01711223344" &&
                  a.email === "tanvir@gigamartbd.com" &&
                  a.password === "demo1234"
                )
            );
            setAccounts(realAccounts);
          }
        }

        const savedUser = localStorage.getItem(STORAGE_KEYS.USER);
        if (savedUser) {
          const parsedUser = JSON.parse(savedUser) as UserProfile;
          const isLegacyDemo =
            parsedUser?.phone === "01711223344" &&
            parsedUser?.email === "tanvir@gigamartbd.com";
          if (!isLegacyDemo) {
            setUser(parsedUser);
          } else {
            localStorage.removeItem(STORAGE_KEYS.USER);
          }
        }
      } catch {
        // Fallback safely if localStorage is unavailable
      }
      setHydrated(true);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
      localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
      localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
      localStorage.setItem(STORAGE_KEYS.WISHLIST, JSON.stringify(wishlist));
      localStorage.setItem(STORAGE_KEYS.REVIEWS, JSON.stringify(reviews));
      localStorage.setItem(STORAGE_KEYS.ADDRESSES, JSON.stringify(addresses));
      localStorage.setItem(STORAGE_KEYS.MESSAGES, JSON.stringify(contactMessages));
      localStorage.setItem(STORAGE_KEYS.ACCOUNTS, JSON.stringify(accounts));
      if (user) {
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
      } else {
        localStorage.removeItem(STORAGE_KEYS.USER);
      }
    } catch {}
  }, [categories, cart, products, orders, wishlist, reviews, addresses, contactMessages, accounts, user, hydrated]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 3400);
    return () => clearTimeout(t);
  }, [toastMessage]);

  const openAuthModal = useCallback((mode: "login" | "signup", promptMsg?: string) => {
    setAuthPromptMessage(promptMsg || null);
    setAuthModalMode(mode);
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModalMode(null);
    setAuthPromptMessage(null);
  }, []);

  const consumePendingCheckoutRedirect = useCallback(() => {
    const val = pendingCheckoutRedirectRef.current;
    pendingCheckoutRedirectRef.current = false;
    return val;
  }, []);

  const commitItemToCart = useCallback(
    (product: Product, variant?: string, quantity = 1) => {
      const chosenVariant = variant || product.variants[0] || "Standard";
      setCart((prev) => {
        const idx = prev.findIndex(
          (item) => item.productId === product.id && item.variant === chosenVariant
        );
        if (idx > -1) {
          const updated = [...prev];
          const nextQty = Math.min(product.stock, updated[idx].quantity + quantity);
          updated[idx] = { ...updated[idx], quantity: nextQty };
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
            quantity: Math.min(product.stock, quantity),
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
    commitItemToCart(pending.product, pending.variant, pending.quantity);
    if (pending.goToCheckout) {
      pendingCheckoutRedirectRef.current = true;
    }
  }, [commitItemToCart]);

  const addToCart = useCallback(
    (
      product: Product,
      variant?: string,
      quantity = 1,
      options?: { goToCheckout?: boolean }
    ): boolean => {
      if (product.stock <= 0) {
        showToast("দুঃখিত, এই পণ্যটি বর্তমানে স্টক আউট।");
        return false;
      }

      // Customer MUST be logged in (or create an account) to add to cart or place an order
      if (!user) {
        pendingCartRef.current = {
          product,
          variant,
          quantity,
          goToCheckout: Boolean(options?.goToCheckout),
        };
        const msg = options?.goToCheckout
          ? `Please Login or Create an Account to order "${product.title}".`
          : `Please Login or Create an Account to add "${product.title}" to your cart.`;
        setAuthPromptMessage(msg);
        setAuthModalMode("login");
        showToast("কার্টে যোগ বা অর্ডার করতে অনুগ্রহ করে লগইন অথবা নতুন অ্যাকাউন্ট তৈরি করুন।");
        return false;
      }

      commitItemToCart(product, variant, quantity);
      showToast(`"${product.title}" কার্টে যোগ হয়েছে!`);
      return true;
    },
    [user, commitItemToCart, showToast]
  );

  const removeFromCart = useCallback((productId: string, variant: string) => {
    setCart((prev) =>
      prev.filter((item) => !(item.productId === productId && item.variant === variant))
    );
  }, []);

  const updateQuantity = useCallback(
    (productId: string, variant: string, quantity: number) => {
      if (quantity <= 0) {
        removeFromCart(productId, variant);
        return;
      }
      setCart((prev) =>
        prev.map((item) =>
          item.productId === productId && item.variant === variant
            ? { ...item, quantity }
            : item
        )
      );
    },
    [removeFromCart]
  );

  const clearCart = useCallback(() => setCart([]), []);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const addSubcategory = useCallback(
    (categorySlug: string, rawName: string) => {
      const cleaned = rawName.trim();
      if (!cleaned) return;
      setCategories((prev) =>
        prev.map((cat) => {
          if (cat.slug !== categorySlug) return cat;
          if (cat.subcategories.some((s) => s.toLowerCase() === cleaned.toLowerCase())) {
            return cat;
          }
          return { ...cat, subcategories: [...cat.subcategories, cleaned] };
        })
      );
      showToast(`Subcategory "${cleaned}" added!`);
    },
    [showToast]
  );

  const removeSubcategory = useCallback(
    (categorySlug: string, name: string) => {
      setCategories((prev) =>
        prev.map((cat) => {
          if (cat.slug !== categorySlug) return cat;
          return {
            ...cat,
            subcategories: cat.subcategories.filter((s) => s !== name),
          };
        })
      );
      showToast(`Subcategory "${name}" removed.`);
    },
    [showToast]
  );

  const toggleWishlist = useCallback(
    (productId: string) => {
      setWishlist((prev) => {
        if (prev.includes(productId)) {
          showToast("উইশলিস্ট থেকে সরানো হয়েছে।");
          return prev.filter((id) => id !== productId);
        }
        showToast("উইশলিস্টে সংরক্ষণ করা হয়েছে!");
        return [productId, ...prev];
      });
    },
    [showToast]
  );

  const isWishlisted = useCallback(
    (productId: string) => wishlist.includes(productId),
    [wishlist]
  );

  const getProductReviews = useCallback(
    (productId: string) => reviews.filter((r) => r.productId === productId),
    [reviews]
  );

  const addProductReview = useCallback(
    (productId: string, author: string, rating: number, comment: string) => {
      const newRev: ProductReview = {
        id: `rev-${Date.now()}`,
        productId,
        author: author.trim() || "Verified Customer",
        rating,
        comment: comment.trim(),
        createdAt: new Date().toISOString(),
        verifiedPurchase: true,
      };
      setReviews((prev) => [newRev, ...prev]);
      setProducts((prev) =>
        prev.map((p) => {
          if (p.id !== productId) return p;
          const totalScore = p.rating * p.reviews + rating;
          const nextReviews = p.reviews + 1;
          return {
            ...p,
            reviews: nextReviews,
            rating: Number((totalScore / nextReviews).toFixed(1)),
          };
        })
      );
      showToast("আপনার রিভিউ সফলভাবে প্রকাশিত হয়েছে!");
    },
    [showToast]
  );

  const addAddress = useCallback(
    (addr: Omit<SavedAddress, "id">) => {
      const ownerKey = getUserOwnerKey(user);
      const created: SavedAddress = {
        ...addr,
        id: `addr-${Date.now()}`,
        ownerKey: addr.ownerKey || ownerKey,
      };
      setAddresses((prev) => [created, ...prev]);
      showToast("নতুন ডেলিভারি ঠিকানা সংরক্ষিত হয়েছে!");
    },
    [user, showToast]
  );

  const deleteAddress = useCallback(
    (id: string) => {
      setAddresses((prev) => prev.filter((a) => a.id !== id));
      showToast("ঠিকানাটি মুছে ফেলা হয়েছে।");
    },
    [showToast]
  );

  const addContactMessage = useCallback(
    (msg: { name: string; phone: string; message: string }) => {
      const created: ContactMessage = {
        id: `msg-${Date.now()}`,
        name: msg.name,
        phone: msg.phone,
        message: msg.message,
        createdAt: new Date().toISOString(),
        status: "New",
      };
      setContactMessages((prev) => [created, ...prev]);
      showToast("আপনার বার্তা পাঠানো হয়েছে! আমাদের টিম শীঘ্রই যোগাযোগ করবে।");
    },
    [showToast]
  );

  const toggleMessageStatus = useCallback(
    (id: string) => {
      setContactMessages((prev) =>
        prev.map((m) =>
          m.id === id ? { ...m, status: m.status === "New" ? "Resolved" : "New" } : m
        )
      );
      showToast("Message status updated.");
    },
    [showToast]
  );

  const deleteContactMessage = useCallback(
    (id: string) => {
      setContactMessages((prev) => prev.filter((m) => m.id !== id));
      showToast("Message deleted.");
    },
    [showToast]
  );

  const addProduct = useCallback(
    (productData: Omit<Product, "id">) => {
      const newProduct: Product = {
        ...productData,
        id: `gm-custom-${Date.now()}`,
      };
      setProducts((prev) => [newProduct, ...prev]);
      // Ensure new custom subcategory is registered inside its parent category
      if (newProduct.subcategory) {
        setCategories((prev) =>
          prev.map((cat) => {
            if (cat.slug !== newProduct.categorySlug) return cat;
            if (cat.subcategories.some((s) => s.toLowerCase() === newProduct.subcategory.toLowerCase())) {
              return cat;
            }
            return { ...cat, subcategories: [...cat.subcategories, newProduct.subcategory] };
          })
        );
      }
      showToast(`নতুন পণ্য "${newProduct.title}" যোগ করা হয়েছে!`);
    },
    [showToast]
  );

  const updateProduct = useCallback(
    (id: string, patch: Partial<Product>) => {
      setProducts((prev) =>
        prev.map((p) => {
          if (p.id !== id) return p;
          const nextPrice = patch.price ?? p.price;
          const nextOld = patch.oldPrice ?? p.oldPrice;
          const nextDiscount =
            typeof patch.discountPercent === "number"
              ? patch.discountPercent
              : nextOld > nextPrice
              ? Math.round(((nextOld - nextPrice) / nextOld) * 100)
              : 0;
          return { ...p, ...patch, discountPercent: nextDiscount };
        })
      );
      if (patch.subcategory && patch.categorySlug) {
        const sub = patch.subcategory;
        const catSlug = patch.categorySlug;
        setCategories((prev) =>
          prev.map((cat) => {
            if (cat.slug !== catSlug) return cat;
            if (cat.subcategories.some((s) => s.toLowerCase() === sub.toLowerCase())) {
              return cat;
            }
            return { ...cat, subcategories: [...cat.subcategories, sub] };
          })
        );
      }
      showToast("পণ্যের তথ্য আপডেট হয়েছে!");
    },
    [showToast]
  );

  const deleteProduct = useCallback(
    (id: string) => {
      setProducts((prev) => prev.filter((p) => p.id !== id));
      showToast("পণ্যটি ক্যাটালগ থেকে মুছে ফেলা হয়েছে।");
    },
    [showToast]
  );

  const duplicateProduct = useCallback(
    (id: string) => {
      setProducts((prev) => {
        const target = prev.find((p) => p.id === id);
        if (!target) return prev;
        const suffix = Date.now().toString().slice(-4);
        const copy: Product = {
          ...target,
          id: `gm-copy-${Date.now()}`,
          slug: `${target.slug}-copy-${suffix}`,
          title: `${target.title} (Copy)`,
        };
        return [copy, ...prev];
      });
      showToast("Product duplicated! Click Edit to customize.");
    },
    [showToast]
  );

  const resetDefaultProducts = useCallback(() => {
    setProducts(INITIAL_PRODUCTS);
    setCategories(CATEGORIES);
    showToast("Default 50-product catalog & subcategories restored!");
  }, [showToast]);

  const deleteOrder = useCallback(
    (orderId: string) => {
      setOrders((prev) => prev.filter((o) => o.id !== orderId));
      showToast(`Order ${orderId} deleted from list.`);
    },
    [showToast]
  );

  const placeOrder = useCallback(
    (payload: PlaceOrderPayload): Order => {
      const nextNum = 1004 + orders.length;
      const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
      const total = Math.max(0, subtotal - payload.discountAmount + payload.deliveryCharge);
      const newOrder: Order = {
        id: `GM-2026-${nextNum}`,
        createdAt: new Date().toISOString(),
        customerName: payload.customerName,
        phone: payload.phone,
        email: payload.email,
        address: payload.address,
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
        items: [...cart],
      };

      setProducts((prev) =>
        prev.map((prod) => {
          const boughtQty = cart
            .filter((ci) => ci.productId === prod.id)
            .reduce((s, ci) => s + ci.quantity, 0);
          if (boughtQty <= 0) return prod;
          return { ...prod, stock: Math.max(0, prod.stock - boughtQty) };
        })
      );

      setOrders((prev) => [newOrder, ...prev]);

      // Auto-save this delivery address to the logged-in customer's own address book
      const ownerKey = getUserOwnerKey(user);
      if (ownerKey && payload.address.trim()) {
        setAddresses((prev) => {
          const alreadySaved = prev.some(
            (a) =>
              a.ownerKey === ownerKey &&
              a.address.trim().toLowerCase() === payload.address.trim().toLowerCase()
          );
          if (alreadySaved) return prev;
          const zoneLabel =
            payload.deliveryZone === "inside-dhaka"
              ? "Home (Dhaka)"
              : payload.deliveryZone === "sub-dhaka"
              ? "Sub-Dhaka"
              : "Delivery Address";
          return [
            {
              id: `addr-${Date.now()}`,
              ownerKey,
              label: zoneLabel,
              fullName: payload.customerName,
              phone: payload.phone,
              address: payload.address.trim(),
              zone: payload.deliveryZone,
            },
            ...prev,
          ];
        });
      }

      setCart([]);
      showToast(`অর্ডার সফল! Order ID: ${newOrder.id}`);
      return newOrder;
    },
    [cart, orders.length, user, showToast]
  );

  const updateOrderStatus = useCallback(
    (orderId: string, status: OrderStatus) => {
      const target = orders.find((o) => o.id === orderId);
      if (!target) return;

      const wasInactive =
        target.status === "Cancelled" || target.status === "Returned";
      const becomingInactive = status === "Cancelled" || status === "Returned";

      // Restore stock if moving from active -> Cancelled/Returned; deduct if reopening
      if (!wasInactive && becomingInactive) {
        setProducts((prev) =>
          prev.map((prod) => {
            const qty = target.items
              .filter((ci) => ci.productId === prod.id)
              .reduce((s, ci) => s + ci.quantity, 0);
            if (qty <= 0) return prod;
            return { ...prod, stock: prod.stock + qty };
          })
        );
      } else if (wasInactive && !becomingInactive) {
        setProducts((prev) =>
          prev.map((prod) => {
            const qty = target.items
              .filter((ci) => ci.productId === prod.id)
              .reduce((s, ci) => s + ci.quantity, 0);
            if (qty <= 0) return prod;
            return { ...prod, stock: Math.max(0, prod.stock - qty) };
          })
        );
      }

      setOrders((prev) =>
        prev.map((o) => {
          if (o.id !== orderId) return o;
          const nextPayStatus: PaymentStatus =
            status === "Delivered"
              ? "Paid"
              : (status === "Cancelled" || status === "Returned") &&
                o.paymentStatus === "Paid"
              ? "Refunded"
              : o.paymentStatus;
          return { ...o, status, paymentStatus: nextPayStatus };
        })
      );
      showToast(`Order ${orderId} moved to ${status}`);
    },
    [orders, showToast]
  );

  const cancelOrder = useCallback(
    (orderId: string) => {
      const target = orders.find((o) => o.id === orderId);
      if (!target || target.status === "Cancelled" || target.status === "Delivered") return;

      setProducts((prev) =>
        prev.map((prod) => {
          const qtyToRestore = target.items
            .filter((ci) => ci.productId === prod.id)
            .reduce((s, ci) => s + ci.quantity, 0);
          if (qtyToRestore <= 0) return prod;
          return { ...prod, stock: prod.stock + qtyToRestore };
        })
      );

      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? {
                ...o,
                status: "Cancelled",
                paymentStatus: o.paymentStatus === "Paid" ? "Refunded" : o.paymentStatus,
              }
            : o
        )
      );
      showToast(`অর্ডার ${orderId} বাতিল করা হয়েছে।`);
    },
    [orders, showToast]
  );

  const findOrderById = useCallback(
    (orderId: string) => {
      const cleaned = orderId.trim().toUpperCase();
      return orders.find((o) => o.id.toUpperCase() === cleaned);
    },
    [orders]
  );

  const loginUser = useCallback(
    (profile: UserProfile) => {
      const normalizedPhone = normalizeBdPhone(profile.phone);
      const normalizedEmail = (profile.email || "").trim().toLowerCase();
      const hydratedProfile: UserProfile = {
        ...profile,
        phone: normalizedPhone || profile.phone,
        email: normalizedEmail || profile.email,
        joinedAt: profile.joinedAt || new Date().toISOString(),
        points: profile.points ?? 200,
        verified: profile.verified ?? true,
      };
      setAccounts((prev) => {
        const exists = prev.some(
          (a) =>
            (normalizedPhone && normalizeBdPhone(a.phone) === normalizedPhone) ||
            (normalizedEmail && a.email.toLowerCase() === normalizedEmail)
        );
        if (exists) return prev;
        return [
          {
            ...hydratedProfile,
            password: Math.random().toString(36).slice(2, 12),
          },
          ...prev,
        ];
      });
      setUser(hydratedProfile);
      setAuthModalMode(null);
      setAuthPromptMessage(null);
      flushPendingCartOnAuth();
      showToast(`স্বাগতম, ${hydratedProfile.name}!`);
    },
    [flushPendingCartOnAuth, showToast]
  );

  const logoutUser = useCallback(() => {
    setUser(null);
    pendingCartRef.current = null;
    pendingCheckoutRedirectRef.current = false;
    showToast("লগআউট সম্পন্ন হয়েছে।");
  }, [showToast]);

  const updateUserProfile = useCallback(
    (patch: Partial<UserProfile>) => {
      setUser((prev) => {
        if (!prev) return prev;
        const updated = { ...prev, ...patch };
        setAccounts((accs) =>
          accs.map((a) =>
            normalizeBdPhone(a.phone) === normalizeBdPhone(prev.phone)
              ? { ...a, ...patch }
              : a
          )
        );
        return updated;
      });
      showToast("প্রোফাইল সফলভাবে আপডেট হয়েছে!");
    },
    [showToast]
  );

  const registerAccount = useCallback(
    (payload: {
      name: string;
      phone: string;
      email?: string;
      password: string;
      verified?: boolean;
    }): AuthResult => {
      const phone = normalizeBdPhone(payload.phone);
      const email = (payload.email || "").trim().toLowerCase();

      if (!/^01[3-9]\d{8}$/.test(phone)) {
        return { ok: false, error: "Please enter a valid Bangladesh mobile number (01XXXXXXXXX)." };
      }
      if (payload.password.length < 6) {
        return { ok: false, error: "Password must be at least 6 characters long." };
      }

      const duplicate = accounts.find(
        (a) =>
          normalizeBdPhone(a.phone) === phone ||
          (email && a.email.toLowerCase() === email)
      );
      if (duplicate) {
        return {
          ok: false,
          error: "An account with this mobile number or email already exists. Please sign in.",
        };
      }

      const newAcc: StoredAccount = {
        name: payload.name.trim(),
        phone,
        email: email || `${phone}@gigamartbd.com`,
        password: payload.password,
        verified: payload.verified ?? true,
        provider: "password",
        joinedAt: new Date().toISOString(),
        points: 200,
      };

      setAccounts((prev) => [newAcc, ...prev]);
      const { password: _unusedPassword, ...publicProfile } = newAcc;
      void _unusedPassword;
      setUser(publicProfile);
      setAuthModalMode(null);
      setAuthPromptMessage(null);
      flushPendingCartOnAuth();
      showToast(`অ্যাকাউন্ট তৈরি সফল! স্বাগতম ${publicProfile.name} (+200 Welcome Points)`);
      return { ok: true };
    },
    [accounts, flushPendingCartOnAuth, showToast]
  );

  const authenticateWithPassword = useCallback(
    (identifier: string, password: string): AuthResult => {
      const raw = identifier.trim();
      const normPhone = normalizeBdPhone(raw);
      const lowerEmail = raw.toLowerCase();

      const found = accounts.find(
        (a) =>
          normalizeBdPhone(a.phone) === normPhone ||
          a.email.toLowerCase() === lowerEmail
      );

      if (!found) {
        return {
          ok: false,
          error: "No account found with that mobile number or email. Try Sign Up or OTP.",
        };
      }

      if (found.password !== password) {
        return {
          ok: false,
          error: "Incorrect password. Please try again or reset via OTP.",
        };
      }

      const { password: _unusedPassword, ...publicProfile } = found;
      void _unusedPassword;
      setUser(publicProfile);
      setAuthModalMode(null);
      setAuthPromptMessage(null);
      flushPendingCartOnAuth();
      showToast(`স্বাগতম ফিরে আসার জন্য, ${publicProfile.name}!`);
      return { ok: true };
    },
    [accounts, flushPendingCartOnAuth, showToast]
  );

  const authenticateWithOtp = useCallback(
    (channel: "phone" | "email", destination: string): UserProfile => {
      const normPhone = channel === "phone" ? normalizeBdPhone(destination) : "";
      const normEmail = channel === "email" ? destination.trim().toLowerCase() : "";

      const existing = accounts.find((a) =>
        channel === "phone"
          ? normalizeBdPhone(a.phone) === normPhone
          : a.email.toLowerCase() === normEmail
      );

      if (existing) {
        const { password: _unusedPassword, ...publicProfile } = existing;
        void _unusedPassword;
        setUser(publicProfile);
        setAuthModalMode(null);
        setAuthPromptMessage(null);
        flushPendingCartOnAuth();
        showToast(`OTP ভেরিফাইড! স্বাগতম, ${publicProfile.name}`);
        return publicProfile;
      }

      const fallbackName =
        channel === "email"
          ? normEmail.split("@")[0].replace(/[._-]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())
          : `GigaMart Shopper (${normPhone.slice(-4)})`;

      const newAcc: StoredAccount = {
        name: fallbackName,
        phone: normPhone || "01700000000",
        email: normEmail || `${normPhone}@gigamartbd.com`,
        password: Math.random().toString(36).slice(2, 10),
        verified: true,
        provider: "phone",
        joinedAt: new Date().toISOString(),
        points: 200,
      };
      setAccounts((prev) => [newAcc, ...prev]);
      const { password: _unusedPassword, ...publicProfile } = newAcc;
      void _unusedPassword;
      setUser(publicProfile);
      setAuthModalMode(null);
      setAuthPromptMessage(null);
      flushPendingCartOnAuth();
      showToast(`OTP লগইন সফল! +200 Welcome Points যোগ হয়েছে`);
      return publicProfile;
    },
    [accounts, flushPendingCartOnAuth, showToast]
  );

  const checkAccountExists = useCallback(
    (channel: "phone" | "email", destination: string): boolean => {
      const cleaned = destination.trim();
      if (!cleaned) return false;
      if (channel === "email") {
        const lower = cleaned.toLowerCase();
        return accounts.some((a) => a.email.toLowerCase() === lower);
      }
      const norm = normalizeBdPhone(cleaned);
      return accounts.some((a) => normalizeBdPhone(a.phone) === norm);
    },
    [accounts]
  );

  const resetAccountPassword = useCallback(
    (
      rawIdentifier: string,
      newPassword: string,
      options?: { autoLogin?: boolean }
    ): AuthResult => {
      const cleaned = rawIdentifier.trim();
      const isEmail = cleaned.includes("@");
      const normPhone = isEmail ? "" : normalizeBdPhone(cleaned);
      const normEmail = isEmail ? cleaned.toLowerCase() : "";

      if (newPassword.length < 6) {
        return { ok: false, error: "New password must be at least 6 characters." };
      }

      const target = accounts.find((a) =>
        isEmail
          ? a.email.toLowerCase() === normEmail
          : normalizeBdPhone(a.phone) === normPhone
      );

      if (!target) {
        return {
          ok: false,
          error: isEmail
            ? "No account registered with this email address."
            : "No account registered with this phone number.",
        };
      }

      setAccounts((prev) =>
        prev.map((a) =>
          (isEmail
            ? a.email.toLowerCase() === normEmail
            : normalizeBdPhone(a.phone) === normPhone)
            ? { ...a, password: newPassword }
            : a
        )
      );

      if (options?.autoLogin) {
        const { password: _unusedPassword, ...publicProfile } = target;
        void _unusedPassword;
        setUser(publicProfile);
        setAuthModalMode(null);
        setAuthPromptMessage(null);
        flushPendingCartOnAuth();
        showToast(`পাসওয়ার্ড আপডেট হয়েছে এবং লগইন সম্পন্ন হয়েছে, ${publicProfile.name}!`);
      } else {
        showToast("পাসওয়ার্ড সফলভাবে পরিবর্তন হয়েছে! এখন নতুন পাসওয়ার্ড দিয়ে লগইন করুন।");
      }
      return { ok: true };
    },
    [accounts, flushPendingCartOnAuth, showToast]
  );

  const adminResetCustomerPassword = useCallback(
    (rawIdentifier: string, newPassword: string): AuthResult => {
      const cleaned = rawIdentifier.trim();
      const isEmail = cleaned.includes("@");
      const normPhone = isEmail ? "" : normalizeBdPhone(cleaned);
      const normEmail = isEmail ? cleaned.toLowerCase() : "";

      if (newPassword.length < 6) {
        return { ok: false, error: "Temporary password must be at least 6 characters." };
      }

      const exists = accounts.some((a) =>
        isEmail
          ? a.email.toLowerCase() === normEmail
          : normalizeBdPhone(a.phone) === normPhone
      );
      if (!exists) {
        return { ok: false, error: "Customer account not found." };
      }

      setAccounts((prev) =>
        prev.map((a) =>
          (isEmail
            ? a.email.toLowerCase() === normEmail
            : normalizeBdPhone(a.phone) === normPhone)
            ? { ...a, password: newPassword }
            : a
        )
      );
      showToast("Customer password updated! Share the new temporary password securely.");
      return { ok: true };
    },
    [accounts, showToast]
  );

  const deleteCustomerAccount = useCallback(
    (phone: string) => {
      const norm = normalizeBdPhone(phone);
      setAccounts((prev) => prev.filter((a) => normalizeBdPhone(a.phone) !== norm));
      setUser((prev) => (prev && normalizeBdPhone(prev.phone) === norm ? null : prev));
      showToast("Customer account removed.");
    },
    [showToast]
  );

  const customers: UserProfile[] = accounts.map(({ password: _unusedPw, ...rest }) => {
    void _unusedPw;
    return rest;
  });

  const currentOwnerKey = getUserOwnerKey(user);
  const userAddresses: SavedAddress[] = currentOwnerKey
    ? addresses.filter((a) => a.ownerKey === currentOwnerKey)
    : [];

  return (
    <StoreContext.Provider
      value={{
        categories,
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
        addresses: userAddresses,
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
