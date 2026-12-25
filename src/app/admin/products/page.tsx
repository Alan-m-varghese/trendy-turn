"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Edit3,
  ExternalLink,
  Plus,
  RefreshCw,
  Search,
  Trash2,
} from "lucide-react";
import { useAdmin } from "@/context/AdminContext";
import { CATEGORIES } from "@/data/mockProducts";
import { ProductStatusBadge } from "@/components/admin/StatusBadge";
import { cn, formatCurrency } from "@/lib/utils";

export default function AdminProductsPage() {
  const {
    products,
    toggleProductStatus,
    deleteProduct,
    refreshData,
    refreshing,
    dataMode,
    showToast,
  } = useAdmin();

  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "draft">(
    "all"
  );
  const [stockFilter, setStockFilter] = useState<
    "all" | "low" | "out"
  >("all");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();

    return products.filter((p) => {
      const totalStock = p.variants.reduce((sum, v) => sum + v.stock, 0);
      const hasLowVariant = p.variants.some((v) => v.stock > 0 && v.stock <= 10);

      if (categoryFilter !== "all" && p.category !== categoryFilter) {
        return false;
      }
      if (statusFilter !== "all" && p.status !== statusFilter) {
        return false;
      }
      if (stockFilter === "low" && !hasLowVariant && totalStock > 10) {
        return false;
      }
      if (stockFilter === "out" && totalStock > 0) {
        return false;
      }
      if (
        q &&
        !p.title.toLowerCase().includes(q) &&
        !p.sku.toLowerCase().includes(q) &&
        !p.tags.some((t) => t.toLowerCase().includes(q))
      ) {
        return false;
      }
      return true;
    });
  }, [products, query, categoryFilter, statusFilter, stockFilter]);

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-obsidian sm:text-2xl">
            Product Manager
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            {products.length} products in{" "}
            {dataMode === "supabase" ? "live Supabase catalog" : "mock catalog"}{" "}
            · Toggle Active/Draft status or edit variants &amp; pricing.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void refreshData()}
            disabled={refreshing}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw
              className={cn("h-3.5 w-3.5", refreshing && "animate-spin")}
            />
            {refreshing ? "Syncing..." : "Sync Catalog"}
          </button>
          <Link
            href="/admin/products/new"
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-crimson-800 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-crimson-900"
          >
            <Plus className="h-4 w-4" /> Add Product
          </Link>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by product title, SKU, or tag..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs text-obsidian placeholder:text-slate-400 focus:border-crimson-800 focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by category"
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-crimson-800 focus:outline-none cursor-pointer"
          >
            <option value="all">All Categories</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            value={stockFilter}
            onChange={(e) =>
              setStockFilter(e.target.value as "all" | "low" | "out")
            }
            aria-label="Filter by stock level"
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-crimson-800 focus:outline-none cursor-pointer"
          >
            <option value="all">All Stock Levels</option>
            <option value="low">Low Stock (≤ 10)</option>
            <option value="out">Out of Stock (0)</option>
          </select>

          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs">
            {(["all", "active", "draft"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={cn(
                  "rounded-md px-2.5 py-1 font-semibold capitalize transition cursor-pointer",
                  statusFilter === tab
                    ? "bg-white text-obsidian shadow-2xs"
                    : "text-slate-500 hover:text-obsidian"
                )}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Product Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">SKU</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Stock</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-12 text-center text-xs text-slate-500"
                  >
                    No products matched your current filters.
                  </td>
                </tr>
              ) : (
                filtered.map((product) => {
                  const totalStock = product.variants.reduce(
                    (sum, v) => sum + v.stock,
                    0
                  );
                  const isLow = totalStock > 0 && totalStock <= 10;
                  const isOut = totalStock === 0;

                  return (
                    <tr key={product.id} className="hover:bg-slate-50/60">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
                            <Image
                              src={
                                product.images[0] ??
                                "/images/brand-logo-emblem.jpg"
                              }
                              alt={product.title}
                              fill
                              sizes="44px"
                              className="object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <Link
                              href={`/admin/products/${product.id}/edit`}
                              className="block max-w-xs truncate font-semibold text-obsidian hover:text-crimson-800"
                            >
                              {product.title}
                            </Link>
                            <span className="block max-w-xs truncate font-mono text-[10px] text-slate-400">
                              /{product.slug} · {product.variants.length}{" "}
                              variant{product.variants.length === 1 ? "" : "s"}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3 font-mono text-[11px] font-medium text-slate-700 whitespace-nowrap">
                        {product.sku}
                      </td>

                      <td className="px-4 py-3 whitespace-nowrap text-slate-600">
                        {product.category}
                      </td>

                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="font-semibold text-obsidian">
                          {formatCurrency(product.basePrice)}
                        </span>
                        {product.compareAtPrice && (
                          <span className="ml-1.5 text-[11px] text-slate-400 line-through">
                            {formatCurrency(product.compareAtPrice)}
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-3 whitespace-nowrap">
                        <span
                          className={cn(
                            "font-semibold",
                            isOut
                              ? "text-rose-600"
                              : isLow
                                ? "text-amber-700"
                                : "text-obsidian"
                          )}
                        >
                          {totalStock} units
                        </span>
                      </td>

                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="flex items-center gap-2.5">
                          <button
                            type="button"
                            role="switch"
                            aria-checked={product.status === "active"}
                            aria-label={`Toggle ${product.title} status`}
                            onClick={async () => {
                              try {
                                const next =
                                  product.status === "active"
                                    ? "draft"
                                    : "active";
                                await toggleProductStatus(product.id);
                                showToast({
                                  title:
                                    next === "active"
                                      ? "Product Published"
                                      : "Moved to Draft",
                                  description: `"${product.title}" is now ${next}.`,
                                });
                              } catch (err) {
                                showToast({
                                  title: "Status Update Failed",
                                  description:
                                    err instanceof Error
                                      ? err.message
                                      : "Could not update product status.",
                                  tone: "error",
                                });
                              }
                            }}
                            className={cn(
                              "relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors cursor-pointer",
                              product.status === "active"
                                ? "bg-crimson-800"
                                : "bg-slate-300"
                            )}
                          >
                            <span
                              className={cn(
                                "inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform",
                                product.status === "active"
                                  ? "translate-x-4.5"
                                  : "translate-x-1"
                              )}
                            />
                          </button>
                          <ProductStatusBadge status={product.status} />
                        </div>
                      </td>

                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <Link
                            href={`/product/${product.slug}`}
                            target="_blank"
                            aria-label={`View ${product.title} live`}
                            title="View in Storefront"
                            className="rounded-md border border-slate-200 p-1.5 text-slate-500 hover:border-crimson-800 hover:text-crimson-800"
                          >
                            <ExternalLink className="h-3 w-3" />
                          </Link>

                          <Link
                            href={`/admin/products/${product.id}/edit`}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-crimson-800 hover:text-crimson-800"
                          >
                            <Edit3 className="h-3 w-3" /> Edit
                          </Link>

                          {confirmDeleteId === product.id ? (
                            <button
                              type="button"
                              onClick={async () => {
                                try {
                                  await deleteProduct(product.id);
                                  setConfirmDeleteId(null);
                                  showToast({
                                    title: "Product Deleted",
                                    description: `"${product.title}" was removed from the catalog.`,
                                  });
                                } catch (err) {
                                  showToast({
                                    title: "Delete Failed",
                                    description:
                                      err instanceof Error
                                        ? err.message
                                        : "Could not delete product.",
                                    tone: "error",
                                  });
                                }
                              }}
                              className="rounded-md bg-rose-600 px-2 py-1 text-[11px] font-semibold text-white hover:bg-rose-700 cursor-pointer"
                            >
                              Confirm
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(product.id)}
                              aria-label={`Delete ${product.title}`}
                              className="rounded-md p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
