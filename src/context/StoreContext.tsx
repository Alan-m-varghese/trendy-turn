"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { CartItem } from "@/types";
import { FREE_SHIPPING_THRESHOLD, PROMO_CODES } from "@/lib/utils";

interface AppliedPromo {
  code: string;
  discountType: "percentage" | "flat";
  discountValue: number;
  label: string;
}

interface StoreContextValue {
  cart: CartItem[];
  wishlist: string[];
  isCartOpen: boolean;
  isSearchOpen: boolean;
  isAccountOpen: boolean;
  promoError: string | null;
  promoValidating: boolean;
  appliedPromo: AppliedPromo | null;
  cartCount: number;
  subtotal: number;
  discountAmount: number;
  shippingCost: number;
  total: number;
  freeShippingRemaining: number;
  freeShippingProgress: number;
  openCart: () => void;
  closeCart: () => void;
  openSearch: () => void;
  closeSearch: () => void;
  openAccount: () => void;
  closeAccount: () => void;
  addToCart: (item: Omit<CartItem, "key">) => void;
  updateQuantity: (key: string, quantity: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
  applyPromoCode: (rawCode: string) => Promise<boolean>;
  removePromoCode: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const CART_STORAGE_KEY = "trendy-turn-cart-v1";
const WISHLIST_STORAGE_KEY = "trendy-turn-wishlist-v1";
const PROMO_STORAGE_KEY = "trendy-turn-promo-v1";

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [appliedPromo, setAppliedPromo] = useState<AppliedPromo | null>(null);
  const [promoError, setPromoError] = useState<string | null>(null);
  const [promoValidating, setPromoValidating] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const savedCart = window.localStorage.getItem(CART_STORAGE_KEY);
      if (savedCart) {
        const parsed = JSON.parse(savedCart) as CartItem[];
        if (Array.isArray(parsed)) setCart(parsed);
      }
      const savedWishlist = window.localStorage.getItem(WISHLIST_STORAGE_KEY);
      if (savedWishlist) {
        const parsed = JSON.parse(savedWishlist) as string[];
        if (Array.isArray(parsed)) setWishlist(parsed);
      }
      const savedPromo = window.localStorage.getItem(PROMO_STORAGE_KEY);
      if (savedPromo) {
        const parsed = JSON.parse(savedPromo) as AppliedPromo;
        if (parsed?.code) setAppliedPromo(parsed);
      }
    } catch {
      // Ignore malformed storage
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore
    }
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
    } catch {
      // Ignore
    }
  }, [wishlist, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      if (appliedPromo) {
        window.localStorage.setItem(
          PROMO_STORAGE_KEY,
          JSON.stringify(appliedPromo)
        );
      } else {
        window.localStorage.removeItem(PROMO_STORAGE_KEY);
      }
    } catch {
      // Ignore
    }
  }, [appliedPromo, hydrated]);

  const openCart = useCallback(() => setIsCartOpen(true), []);
  const closeCart = useCallback(() => setIsCartOpen(false), []);
  const openSearch = useCallback(() => setIsSearchOpen(true), []);
  const closeSearch = useCallback(() => setIsSearchOpen(false), []);
  const openAccount = useCallback(() => setIsAccountOpen(true), []);
  const closeAccount = useCallback(() => setIsAccountOpen(false), []);

  const addToCart = useCallback((item: Omit<CartItem, "key">) => {
    const key = `${item.productId}__${item.color}__${item.size}`;
    setCart((prev) => {
      const existing = prev.find((entry) => entry.key === key);
      if (existing) {
        return prev.map((entry) =>
          entry.key === key
            ? { ...entry, quantity: entry.quantity + item.quantity }
            : entry
        );
      }
      return [...prev, { ...item, key }];
    });
  }, []);

  const updateQuantity = useCallback((key: string, quantity: number) => {
    setCart((prev) => {
      if (quantity <= 0) {
        return prev.filter((entry) => entry.key !== key);
      }
      return prev.map((entry) =>
        entry.key === key ? { ...entry, quantity } : entry
      );
    });
  }, []);

  const removeFromCart = useCallback((key: string) => {
    setCart((prev) => prev.filter((entry) => entry.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    setAppliedPromo(null);
    setPromoError(null);
  }, []);

  const toggleWishlist = useCallback((productId: string) => {
    setWishlist((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  }, []);

  const isWishlisted = useCallback(
    (productId: string) => wishlist.includes(productId),
    [wishlist]
  );

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  );

  const applyPromoCode = useCallback(
    async (rawCode: string) => {
      const normalized = rawCode.trim().toUpperCase();
      if (!normalized) {
        setPromoError("Please enter a promo code.");
        return false;
      }

      setPromoValidating(true);
      setPromoError(null);

      try {
        const res = await fetch("/api/coupons/validate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code: normalized, subtotal }),
        });
        const data = (await res.json()) as {
          valid?: boolean;
          code?: string;
          discountType?: "percentage" | "flat";
          discountValue?: number;
          label?: string;
          error?: string;
        };

        if (!res.ok || !data.valid) {
          setPromoError(data.error ?? "Invalid coupon code.");
          return false;
        }

        setAppliedPromo({
          code: data.code ?? normalized,
          discountType: data.discountType ?? "percentage",
          discountValue: data.discountValue ?? 10,
          label: data.label ?? "Store Privilege",
        });
        return true;
      } catch {
        const fallback = PROMO_CODES[normalized];
        if (!fallback) {
          setPromoError("Could not validate promo code.");
          return false;
        }
        setAppliedPromo({
          code: normalized,
          discountType: "percentage",
          discountValue: Math.round(fallback.discountRate * 100),
          label: fallback.label,
        });
        return true;
      } finally {
        setPromoValidating(false);
      }
    },
    [subtotal]
  );

  const removePromoCode = useCallback(() => {
    setAppliedPromo(null);
    setPromoError(null);
  }, []);

  const metrics = useMemo(() => {
    const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    const discountAmount = appliedPromo
      ? appliedPromo.discountType === "flat"
        ? Math.min(subtotal, appliedPromo.discountValue)
        : Math.round(subtotal * (appliedPromo.discountValue / 100) * 100) / 100
      : 0;
    const afterDiscount = Math.max(0, subtotal - discountAmount);
    const shippingCost =
      afterDiscount === 0 || afterDiscount >= FREE_SHIPPING_THRESHOLD ? 0 : 49;
    const total = afterDiscount + shippingCost;
    const freeShippingRemaining = Math.max(
      0,
      FREE_SHIPPING_THRESHOLD - afterDiscount
    );
    const freeShippingProgress = Math.min(
      100,
      Math.round((afterDiscount / FREE_SHIPPING_THRESHOLD) * 100)
    );

    return {
      cartCount,
      subtotal,
      discountAmount,
      shippingCost,
      total,
      freeShippingRemaining,
      freeShippingProgress,
    };
  }, [cart, subtotal, appliedPromo]);

  const value = useMemo<StoreContextValue>(
    () => ({
      cart,
      wishlist,
      isCartOpen,
      isSearchOpen,
      isAccountOpen,
      promoError,
      promoValidating,
      appliedPromo,
      ...metrics,
      openCart,
      closeCart,
      openSearch,
      closeSearch,
      openAccount,
      closeAccount,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      toggleWishlist,
      isWishlisted,
      applyPromoCode,
      removePromoCode,
    }),
    [
      cart,
      wishlist,
      isCartOpen,
      isSearchOpen,
      isAccountOpen,
      promoError,
      promoValidating,
      appliedPromo,
      metrics,
      openCart,
      closeCart,
      openSearch,
      closeSearch,
      openAccount,
      closeAccount,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      toggleWishlist,
      isWishlisted,
      applyPromoCode,
      removePromoCode,
    ]
  );

  return (
    <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside StoreProvider");
  }
  return ctx;
}
