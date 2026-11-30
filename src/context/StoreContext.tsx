"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import {
  CartItem,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  Order,
  OrderStatus,
  Product,
} from "@/data/catalog";

export interface UserProfile {
  name: string;
  phone: string;
  email: string;
}

interface PlaceOrderPayload {
  customerName: string;
  phone: string;
  email?: string;
  address: string;
  deliveryZone: "inside-dhaka" | "sub-dhaka" | "outside-dhaka";
  deliveryCharge: number;
  paymentMethod: "cod" | "bkash" | "nagad";
  trxId?: string;
  couponCode?: string;
  discountAmount: number;
}

interface StoreContextType {
  products: Product[];
  addProduct: (product: Omit<Product, "id">) => void;
  deleteProduct: (id: string) => void;

  cart: CartItem[];
  cartCount: number;
  cartTotal: number;
  addToCart: (product: Product, variant?: string, quantity?: number) => void;
  removeFromCart: (productId: string, variant: string) => void;
  updateQuantity: (productId: string, variant: string, quantity: number) => void;
  clearCart: () => void;

  orders: Order[];
  placeOrder: (payload: PlaceOrderPayload) => Order;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  findOrderById: (orderId: string) => Order | undefined;

  user: UserProfile | null;
  loginUser: (profile: UserProfile) => void;
  logoutUser: () => void;

  toastMessage: string | null;
  showToast: (msg: string) => void;

  mobileDrawerOpen: boolean;
  setMobileDrawerOpen: (open: boolean) => void;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

const STORAGE_KEYS = {
  CART: "gigamart_bd_cart_v1",
  PRODUCTS: "gigamart_bd_products_v2",
  ORDERS: "gigamart_bd_orders_v1",
  USER: "gigamart_bd_user_v1",
};

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      try {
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

        const savedUser = localStorage.getItem(STORAGE_KEYS.USER);
        if (savedUser) setUser(JSON.parse(savedUser));
      } catch {
        // Fallback to initial seeded state if storage is unavailable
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
      localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
    } catch {}
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
    } catch {}
  }, [products, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
    } catch {}
  }, [orders, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      if (user) {
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
      } else {
        localStorage.removeItem(STORAGE_KEYS.USER);
      }
    } catch {}
  }, [user, hydrated]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 2800);
    return () => clearTimeout(t);
  }, [toastMessage]);

  const addToCart = useCallback(
    (product: Product, variant?: string, quantity = 1) => {
      const chosenVariant = variant || product.variants[0] || "Standard";
      setCart((prev) => {
        const idx = prev.findIndex(
          (item) => item.productId === product.id && item.variant === chosenVariant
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
      showToast(`"${product.title}" কার্টে যোগ হয়েছে!`);
    },
    [showToast]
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

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const addProduct = useCallback(
    (productData: Omit<Product, "id">) => {
      const newProduct: Product = {
        ...productData,
        id: `gm-custom-${Date.now()}`,
      };
      setProducts((prev) => [newProduct, ...prev]);
      showToast(`নতুন পণ্য "${newProduct.title}" যোগ করা হয়েছে!`);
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
        trxId: payload.trxId,
        couponCode: payload.couponCode,
        discountAmount: payload.discountAmount,
        subtotal,
        total,
        status: "Pending",
        items: [...cart],
      };
      setOrders((prev) => [newOrder, ...prev]);
      setCart([]);
      showToast(`অর্ডার সফল! Order ID: ${newOrder.id}`);
      return newOrder;
    },
    [cart, orders.length, showToast]
  );

  const updateOrderStatus = useCallback(
    (orderId: string, status: OrderStatus) => {
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status } : o))
      );
      showToast(`Order ${orderId} status updated to ${status}`);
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

  const loginUser = useCallback(
    (profile: UserProfile) => {
      setUser(profile);
      showToast(`স্বাগতম, ${profile.name}!`);
    },
    [showToast]
  );

  const logoutUser = useCallback(() => {
    setUser(null);
    showToast("লগআউট সম্পন্ন হয়েছে।");
  }, [showToast]);

  return (
    <StoreContext.Provider
      value={{
        products,
        addProduct,
        deleteProduct,
        cart,
        cartCount,
        cartTotal,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        orders,
        placeOrder,
        updateOrderStatus,
        findOrderById,
        user,
        loginUser,
        logoutUser,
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
