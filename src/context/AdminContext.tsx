"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  INITIAL_ADMIN_COUPONS,
  INITIAL_ADMIN_ORDERS,
  INITIAL_ADMIN_PRODUCTS,
  INITIAL_HERO_BANNER,
} from "@/data/mockAdmin";
import {
  AdminCoupon,
  AdminOrder,
  AdminProduct,
  HeroBannerConfig,
  OrderStatus,
} from "@/types/admin";

export interface AdminToast {
  id: string;
  title: string;
  description?: string;
  tone?: "success" | "error";
  actionHref?: string;
  actionLabel?: string;
}

interface AdminContextValue {
  products: AdminProduct[];
  orders: AdminOrder[];
  coupons: AdminCoupon[];
  heroBanner: HeroBannerConfig;
  loading: boolean;
  refreshing: boolean;
  error: string | null;
  dataMode: "supabase" | "mock";
  toast: AdminToast | null;
  showToast: (toast: Omit<AdminToast, "id">) => void;
  dismissToast: () => void;
  refreshData: () => Promise<void>;
  getProductById: (id: string) => AdminProduct | undefined;
  addProduct: (
    product: Omit<AdminProduct, "id" | "updatedAt">
  ) => Promise<AdminProduct>;
  updateProduct: (
    id: string,
    updates: Partial<Omit<AdminProduct, "id">>
  ) => Promise<void>;
  toggleProductStatus: (id: string) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  updateOrderFulfillment: (
    orderId: string,
    updates: {
      status: OrderStatus;
      courierName: string;
      trackingId: string;
      internalNote: string;
    }
  ) => Promise<void>;
  addCoupon: (coupon: Omit<AdminCoupon, "id" | "usageCount">) => Promise<void>;
  toggleCouponActive: (id: string) => Promise<void>;
  deleteCoupon: (id: string) => Promise<void>;
  updateHeroBanner: (
    banner: Omit<HeroBannerConfig, "updatedAt">
  ) => Promise<void>;
  resetDemoStore: () => void;
}

const AdminContext = createContext<AdminContextValue | null>(null);

export function AdminProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<AdminProduct[]>(
    INITIAL_ADMIN_PRODUCTS
  );
  const [orders, setOrders] = useState<AdminOrder[]>(INITIAL_ADMIN_ORDERS);
  const [coupons, setCoupons] = useState<AdminCoupon[]>(INITIAL_ADMIN_COUPONS);
  const [heroBanner, setHeroBanner] =
    useState<HeroBannerConfig>(INITIAL_HERO_BANNER);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dataMode, setDataMode] = useState<"supabase" | "mock">("mock");
  const [toast, setToast] = useState<AdminToast | null>(null);

  const showToast = useCallback((next: Omit<AdminToast, "id">) => {
    const id = String(Date.now());
    setToast({ ...next, id });
    setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 5000);
  }, []);

  const dismissToast = useCallback(() => {
    setToast(null);
  }, []);

  const loadBootstrap = useCallback(async (opts?: { silent?: boolean }) => {
    if (opts?.silent) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);
    try {
      const res = await fetch("/api/admin/bootstrap", {
        cache: "no-store",
      });
      const data = (await res.json()) as {
        mode?: "supabase" | "mock";
        products?: AdminProduct[];
        orders?: AdminOrder[];
        coupons?: AdminCoupon[];
        heroBanner?: HeroBannerConfig;
        error?: string;
      };

      if (!res.ok) {
        setError(data.error ?? "Failed to load admin data.");
        return;
      }

      if (data.mode) setDataMode(data.mode);
      if (data.products) setProducts(data.products);
      if (data.orders) setOrders(data.orders);
      if (data.coupons) setCoupons(data.coupons);
      if (data.heroBanner) setHeroBanner(data.heroBanner);
    } catch {
      setError("Network error loading admin data.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadBootstrap();
  }, [loadBootstrap]);

  const refreshData = useCallback(async () => {
    await loadBootstrap({ silent: true });
  }, [loadBootstrap]);

  const getProductById = useCallback(
    (id: string) => products.find((p) => p.id === id),
    [products]
  );

  const addProduct = useCallback(
    async (input: Omit<AdminProduct, "id" | "updatedAt">) => {
      const res = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      const data = (await res.json()) as {
        product?: AdminProduct;
        error?: string;
      };
      if (!res.ok || !data.product) {
        throw new Error(data.error ?? "Failed to create product");
      }
      setProducts((prev) => [data.product!, ...prev]);
      return data.product;
    },
    []
  );

  const updateProduct = useCallback(
    async (id: string, updates: Partial<Omit<AdminProduct, "id">>) => {
      const res = await fetch(`/api/admin/products/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error ?? "Failed to update product");
      }
      setProducts((prev) =>
        prev.map((p) =>
          p.id === id
            ? {
                ...p,
                ...updates,
                updatedAt: new Date().toISOString().slice(0, 10),
              }
            : p
        )
      );
    },
    []
  );

  const toggleProductStatus = useCallback(
    async (id: string) => {
      const target = products.find((p) => p.id === id);
      if (!target) return;
      const nextStatus = target.status === "active" ? "draft" : "active";
      await updateProduct(id, { status: nextStatus });
    },
    [products, updateProduct]
  );

  const deleteProduct = useCallback(async (id: string) => {
    const res = await fetch(`/api/admin/products/${id}`, {
      method: "DELETE",
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      throw new Error(data.error ?? "Failed to delete product");
    }
    setProducts((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const updateOrderFulfillment = useCallback(
    async (
      orderId: string,
      updates: {
        status: OrderStatus;
        courierName: string;
        trackingId: string;
        internalNote: string;
      }
    ) => {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error ?? "Failed to update order");
      }
      setOrders((prev) =>
        prev.map((ord) =>
          ord.id === orderId ? { ...ord, ...updates } : ord
        )
      );
    },
    []
  );

  const addCoupon = useCallback(
    async (coupon: Omit<AdminCoupon, "id" | "usageCount">) => {
      const res = await fetch("/api/admin/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(coupon),
      });
      const data = (await res.json()) as {
        coupon?: AdminCoupon;
        error?: string;
      };
      if (!res.ok || !data.coupon) {
        throw new Error(data.error ?? "Failed to create coupon");
      }
      setCoupons((prev) => [data.coupon!, ...prev]);
    },
    []
  );

  const toggleCouponActive = useCallback(
    async (id: string) => {
      const target = coupons.find((c) => c.id === id);
      if (!target) return;
      const nextActive = !target.active;

      const res = await fetch(`/api/admin/coupons/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: nextActive }),
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        throw new Error(data.error ?? "Failed to update coupon");
      }

      setCoupons((prev) =>
        prev.map((c) => (c.id === id ? { ...c, active: nextActive } : c))
      );
    },
    [coupons]
  );

  const deleteCoupon = useCallback(async (id: string) => {
    const res = await fetch(`/api/admin/coupons/${id}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      const data = (await res.json()) as { error?: string };
      throw new Error(data.error ?? "Failed to delete coupon");
    }
    setCoupons((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const updateHeroBanner = useCallback(
    async (banner: Omit<HeroBannerConfig, "updatedAt">) => {
      const res = await fetch("/api/admin/banner", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(banner),
      });
      const data = (await res.json()) as {
        heroBanner?: HeroBannerConfig;
        error?: string;
      };
      if (!res.ok || !data.heroBanner) {
        throw new Error(data.error ?? "Failed to update banner");
      }
      setHeroBanner(data.heroBanner);
    },
    []
  );

  const resetDemoStore = useCallback(() => {
    void loadBootstrap();
  }, [loadBootstrap]);

  const value = useMemo<AdminContextValue>(
    () => ({
      products,
      orders,
      coupons,
      heroBanner,
      loading,
      refreshing,
      error,
      dataMode,
      toast,
      showToast,
      dismissToast,
      refreshData,
      getProductById,
      addProduct,
      updateProduct,
      toggleProductStatus,
      deleteProduct,
      updateOrderFulfillment,
      addCoupon,
      toggleCouponActive,
      deleteCoupon,
      updateHeroBanner,
      resetDemoStore,
    }),
    [
      products,
      orders,
      coupons,
      heroBanner,
      loading,
      refreshing,
      error,
      dataMode,
      toast,
      showToast,
      dismissToast,
      refreshData,
      getProductById,
      addProduct,
      updateProduct,
      toggleProductStatus,
      deleteProduct,
      updateOrderFulfillment,
      addCoupon,
      toggleCouponActive,
      deleteCoupon,
      updateHeroBanner,
      resetDemoStore,
    ]
  );

  return (
    <AdminContext.Provider value={value}>{children}</AdminContext.Provider>
  );
}

export function useAdmin(): AdminContextValue {
  const ctx = useContext(AdminContext);
  if (!ctx) {
    throw new Error("useAdmin must be used inside AdminProvider");
  }
  return ctx;
}
