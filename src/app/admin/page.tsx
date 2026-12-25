"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  AlertTriangle,
  ArrowRight,
  IndianRupee,
  Megaphone,
  Package,
  Plus,
  ShoppingCart,
  Tag,
} from "lucide-react";
import { useAdmin } from "@/context/AdminContext";
import { OrderStatusBadge, ProductStatusBadge } from "@/components/admin/StatusBadge";
import { formatCurrency } from "@/lib/utils";

const LOW_STOCK_THRESHOLD = 10;

export default function AdminOverviewPage() {
  const { products, orders, coupons } = useAdmin();

  const metrics = useMemo(() => {
    const validOrders = orders.filter(
      (o) =>
        o.status !== "Cancelled" &&
        (!o.paymentStatus || o.paymentStatus === "paid")
    );
    const totalRevenue = validOrders.reduce((sum, o) => sum + o.total, 0);
    const pendingCount = orders.filter((o) => o.status === "Pending").length;
    const activeProducts = products.filter((p) => p.status === "active").length;

    const lowStockProducts = products
      .map((p) => {
        const totalStock = p.variants.reduce((sum, v) => sum + v.stock, 0);
        const lowVariantCount = p.variants.filter(
          (v) => v.stock <= LOW_STOCK_THRESHOLD
        ).length;
        return { product: p, totalStock, lowVariantCount };
      })
      .filter((entry) => entry.lowVariantCount > 0 || entry.totalStock <= 15);

    return {
      totalRevenue,
      totalOrders: orders.length,
      pendingCount,
      activeProducts,
      totalProducts: products.length,
      lowStockProducts,
      activeCoupons: coupons.filter((c) => c.active).length,
    };
  }, [products, orders, coupons]);

  const kpis = [
    {
      label: "Total Revenue",
      value: formatCurrency(metrics.totalRevenue),
      sub: "Prepaid UPI & Cards (excl. cancelled)",
      icon: IndianRupee,
      tone: "bg-emerald-50 text-emerald-700",
    },
    {
      label: "Total Orders",
      value: String(metrics.totalOrders),
      sub: `${metrics.pendingCount} pending dispatch`,
      icon: ShoppingCart,
      tone: "bg-sky-50 text-sky-700",
    },
    {
      label: "Active Products",
      value: `${metrics.activeProducts} / ${metrics.totalProducts}`,
      sub: "Published on storefront",
      icon: Package,
      tone: "bg-crimson-50 text-crimson-800",
    },
    {
      label: "Low Stock Alerts",
      value: String(metrics.lowStockProducts.length),
      sub: `Variants with ≤ ${LOW_STOCK_THRESHOLD} units`,
      icon: AlertTriangle,
      tone: "bg-amber-50 text-amber-700",
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Page Header & Quick-Action Bar */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-obsidian sm:text-2xl">
            Store Overview
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            Real-time snapshot of Trendy Turn inventory, prepaid orders, and
            active promotions.
          </p>
        </div>

        {/* Quick-Action Bar */}
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/admin/products/new"
            className="inline-flex items-center gap-1.5 rounded-lg bg-crimson-800 px-3 py-2 text-xs font-semibold text-white transition hover:bg-crimson-900"
          >
            <Plus className="h-3.5 w-3.5" /> Add Product
          </Link>
          <Link
            href="/admin/orders?status=Pending"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <ShoppingCart className="h-3.5 w-3.5 text-crimson-800" />
            Pending Orders ({metrics.pendingCount})
          </Link>
          <Link
            href="/admin/marketing"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <Tag className="h-3.5 w-3.5 text-crimson-800" />
            Coupons ({metrics.activeCoupons})
          </Link>
          <Link
            href="/admin/marketing#hero-editor"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <Megaphone className="h-3.5 w-3.5 text-crimson-800" />
            Hero Banner
          </Link>
        </div>
      </div>

      {/* KPI Summary Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    {kpi.label}
                  </p>
                  <p className="mt-1.5 text-2xl font-bold tracking-tight text-obsidian">
                    {kpi.value}
                  </p>
                </div>
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-lg ${kpi.tone}`}
                >
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-2.5 text-[11px] text-slate-500">{kpi.sub}</p>
            </div>
          );
        })}
      </section>

      {/* Main Grid: Recent Orders + Low Stock Alerts */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Recent Orders Table */}
        <section className="xl:col-span-8 rounded-xl border border-slate-200 bg-white shadow-2xs">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
            <div>
              <h2 className="text-sm font-bold text-obsidian">Recent Orders</h2>
              <p className="text-[11px] text-slate-500">
                Latest prepaid transactions across India
              </p>
            </div>
            <Link
              href="/admin/orders"
              className="inline-flex items-center gap-1 text-xs font-semibold text-crimson-800 hover:underline"
            >
              Manage all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-2.5">Order</th>
                  <th className="px-4 py-2.5">Customer</th>
                  <th className="px-4 py-2.5">Payment</th>
                  <th className="px-4 py-2.5">Total</th>
                  <th className="px-4 py-2.5">Status</th>
                  <th className="px-4 py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders.slice(0, 6).map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50/60">
                    <td className="px-4 py-3 font-mono font-semibold text-obsidian whitespace-nowrap">
                      {order.orderNumber}
                      <span className="block font-sans text-[10px] font-normal text-slate-400">
                        {order.createdAt}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-obsidian">
                        {order.customerName}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {order.city}, {order.pinCode}
                      </p>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-700">
                        {order.paymentMethod}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-semibold text-obsidian whitespace-nowrap">
                      {formatCurrency(order.total)}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <OrderStatusBadge status={order.status} />
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <Link
                        href={`/admin/orders?order=${order.id}`}
                        className="font-semibold text-crimson-800 hover:underline"
                      >
                        Inspect
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Low Stock Watchlist */}
        <section className="xl:col-span-4 rounded-xl border border-slate-200 bg-white shadow-2xs">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
            <div>
              <h2 className="text-sm font-bold text-obsidian">
                Low Stock Alerts
              </h2>
              <p className="text-[11px] text-slate-500">
                SKUs needing restock attention
              </p>
            </div>
            <Link
              href="/admin/products"
              className="text-xs font-semibold text-crimson-800 hover:underline"
            >
              Inventory
            </Link>
          </div>

          <div className="divide-y divide-slate-100">
            {metrics.lowStockProducts.length === 0 ? (
              <p className="p-6 text-center text-xs text-slate-500">
                All product variants are well stocked.
              </p>
            ) : (
              metrics.lowStockProducts
                .slice(0, 6)
                .map(({ product, totalStock, lowVariantCount }) => (
                  <div
                    key={product.id}
                    className="flex items-center justify-between gap-3 px-4 py-3"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
                        <Image
                          src={product.images[0] ?? "/images/brand-logo-emblem.jpg"}
                          alt={product.title}
                          fill
                          sizes="36px"
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-obsidian">
                          {product.title}
                        </p>
                        <p className="text-[11px] text-amber-700">
                          {totalStock} total · {lowVariantCount} low variant
                          {lowVariantCount === 1 ? "" : "s"}
                        </p>
                      </div>
                    </div>

                    <Link
                      href={`/admin/products/${product.id}/edit`}
                      className="shrink-0 rounded-md border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-crimson-800 hover:text-crimson-800"
                    >
                      Restock
                    </Link>
                  </div>
                ))
            )}
          </div>
        </section>
      </div>

      {/* Latest Catalog Products */}
      <section className="rounded-xl border border-slate-200 bg-white shadow-2xs">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
          <div>
            <h2 className="text-sm font-bold text-obsidian">
              Catalog Products ({products.length})
            </h2>
            <p className="text-[11px] text-slate-500">
              Newest additions and active storefront inventory
            </p>
          </div>
          <Link
            href="/admin/products"
            className="inline-flex items-center gap-1 text-xs font-semibold text-crimson-800 hover:underline"
          >
            View all products <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="divide-y divide-slate-100">
          {products.slice(0, 6).map((product) => {
            const totalStock = product.variants.reduce(
              (sum, v) => sum + v.stock,
              0
            );
            return (
              <div
                key={product.id}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 hover:bg-slate-50/60"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
                    <Image
                      src={product.images[0] ?? "/images/brand-logo-emblem.jpg"}
                      alt={product.title}
                      fill
                      sizes="40px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-obsidian">
                      {product.title}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {product.category} · {formatCurrency(product.basePrice)} ·{" "}
                      {totalStock} in stock
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <ProductStatusBadge status={product.status} />
                  <Link
                    href={`/admin/products/${product.id}/edit`}
                    className="rounded-md border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-crimson-800 hover:text-crimson-800"
                  >
                    Edit
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
