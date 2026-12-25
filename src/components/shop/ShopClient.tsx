"use client";

import React, { useCallback, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { SlidersHorizontal, X } from "lucide-react";
import {
  CATEGORIES,
  COLLECTIONS,
} from "@/data/mockProducts";
import { ProductCard } from "@/components/product/ProductCard";
import { Drawer } from "@/components/ui/Drawer";
import { Button } from "@/components/ui/Button";
import { cn, formatCurrency } from "@/lib/utils";
import { CollectionSlug, Product, ProductCategory } from "@/types";

type SortOption = "popular" | "newest" | "price-asc" | "price-desc";

const MAX_CATALOG_PRICE = 2500;

export function ShopClient({ products }: { products: Product[] }) {
  const allColors = useMemo(
    () =>
      Array.from(
        new Map(products.flatMap((p) => p.colors).map((c) => [c.name, c])).values()
      ),
    [products]
  );

  const allSizes = useMemo(
    () =>
      Array.from(new Set(products.flatMap((p) => p.sizes.map((s) => s.label)))),
    [products]
  );
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Read filters from URL search params
  const selectedCategory = (searchParams.get("category") ?? "") as
    | ProductCategory
    | "";
  const selectedCollection = (searchParams.get("collection") ?? "") as
    | CollectionSlug
    | "";
  const selectedColor = searchParams.get("color") ?? "";
  const selectedSize = searchParams.get("size") ?? "";
  const inStockOnly = searchParams.get("inStock") === "true";
  const maxPriceParam = Number(searchParams.get("maxPrice") ?? MAX_CATALOG_PRICE);
  const maxPrice = Number.isFinite(maxPriceParam)
    ? Math.min(MAX_CATALOG_PRICE, Math.max(100, maxPriceParam))
    : MAX_CATALOG_PRICE;
  const sortBy = (searchParams.get("sort") ?? "popular") as SortOption;
  const searchQuery = searchParams.get("q") ?? "";

  const updateParams = useCallback(
    (updates: Record<string, string | null>) => {
      const next = new URLSearchParams(searchParams.toString());
      Object.entries(updates).forEach(([key, val]) => {
        if (!val) {
          next.delete(key);
        } else {
          next.set(key, val);
        }
      });
      const qs = next.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams]
  );

  const clearAllFilters = useCallback(() => {
    router.replace(pathname, { scroll: false });
  }, [pathname, router]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = products.filter((product) => {
      if (selectedCategory && product.category !== selectedCategory) {
        return false;
      }
      if (selectedCollection && product.collection !== selectedCollection) {
        return false;
      }
      if (product.price > maxPrice) {
        return false;
      }
      if (inStockOnly && !product.inStock) {
        return false;
      }
      if (
        selectedColor &&
        !product.colors.some((c) => c.name === selectedColor)
      ) {
        return false;
      }
      if (
        selectedSize &&
        !product.sizes.some((s) => s.label === selectedSize)
      ) {
        return false;
      }
      if (
        q &&
        !product.name.toLowerCase().includes(q) &&
        !product.subtitle.toLowerCase().includes(q) &&
        !product.category.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    const sorted = [...list];
    switch (sortBy) {
      case "newest":
        sorted.sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        break;
      case "price-asc":
        sorted.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        sorted.sort((a, b) => b.price - a.price);
        break;
      case "popular":
      default:
        sorted.sort((a, b) => b.popularityScore - a.popularityScore);
        break;
    }

    return sorted;
  }, [
    selectedCategory,
    selectedCollection,
    maxPrice,
    inStockOnly,
    selectedColor,
    selectedSize,
    searchQuery,
    sortBy,
    products,
  ]);

  const activeFilterCount = [
    selectedCategory,
    selectedCollection,
    selectedColor,
    selectedSize,
    inStockOnly ? "inStock" : "",
    maxPrice < MAX_CATALOG_PRICE ? String(maxPrice) : "",
    searchQuery,
  ].filter(Boolean).length;

  const FilterPanel = () => (
    <div className="space-y-7">
      {/* Category */}
      <div>
        <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] text-obsidian">
          Category
        </h3>
        <div className="mt-3 space-y-1.5">
          <button
            type="button"
            onClick={() => updateParams({ category: null })}
            className={cn(
              "flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-medium transition cursor-pointer",
              !selectedCategory
                ? "bg-crimson-800 text-white"
                : "text-plum-muted hover:bg-alabaster hover:text-obsidian"
            )}
          >
            <span>All Categories</span>
            <span>{products.length}</span>
          </button>
          {CATEGORIES.map((category) => {
            const count = products.filter(
              (p) => p.category === category
            ).length;
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() =>
                  updateParams({ category: active ? null : category })
                }
                className={cn(
                  "flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-medium transition cursor-pointer",
                  active
                    ? "bg-crimson-800 text-white"
                    : "text-plum-muted hover:bg-alabaster hover:text-obsidian"
                )}
              >
                <span>{category}</span>
                <span>{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Collection */}
      <div className="border-t border-sand-border pt-6">
        <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] text-obsidian">
          Editorial Capsule
        </h3>
        <div className="mt-3 space-y-1.5">
          {COLLECTIONS.map((col) => {
            const active = selectedCollection === col.slug;
            return (
              <button
                key={col.slug}
                type="button"
                onClick={() =>
                  updateParams({ collection: active ? null : col.slug })
                }
                className={cn(
                  "flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-medium transition cursor-pointer",
                  active
                    ? "bg-crimson-100 font-semibold text-crimson-900"
                    : "text-plum-muted hover:bg-alabaster hover:text-obsidian"
                )}
              >
                <span>{col.title}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Price Range Slider */}
      <div className="border-t border-sand-border pt-6">
        <div className="flex items-center justify-between">
          <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] text-obsidian">
            Max Price
          </h3>
          <span className="text-xs font-semibold text-crimson-800">
            Up to {formatCurrency(maxPrice)}
          </span>
        </div>
        <input
          type="range"
          min={100}
          max={MAX_CATALOG_PRICE}
          step={50}
          value={maxPrice}
          onChange={(e) => {
            const val = Number(e.target.value);
            updateParams({
              maxPrice: val >= MAX_CATALOG_PRICE ? null : String(val),
            });
          }}
          aria-label="Maximum price filter"
          className="mt-3 w-full accent-crimson-800 cursor-pointer"
        />
        <div className="mt-1 flex justify-between text-[10px] text-plum-muted">
          <span>₹100</span>
          <span>₹2,500</span>
        </div>
      </div>

      {/* Availability */}
      <div className="border-t border-sand-border pt-6">
        <label className="flex cursor-pointer items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-obsidian">
            In Stock Only
          </span>
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) =>
              updateParams({ inStock: e.target.checked ? "true" : null })
            }
            className="h-4 w-4 rounded border-sand-border accent-crimson-800 cursor-pointer"
          />
        </label>
      </div>

      {/* Variant Color Attribute */}
      <div className="border-t border-sand-border pt-6">
        <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] text-obsidian">
          Color Palette
        </h3>
        <div className="mt-3 flex flex-wrap gap-2">
          {allColors.map((color) => {
            const active = selectedColor === color.name;
            return (
              <button
                key={color.name}
                type="button"
                onClick={() =>
                  updateParams({ color: active ? null : color.name })
                }
                title={color.name}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] transition cursor-pointer",
                  active
                    ? "border-crimson-800 bg-crimson-50 font-semibold text-crimson-900"
                    : "border-sand-border bg-ivory text-plum-muted hover:border-obsidian/40"
                )}
              >
                <span
                  className="h-2.5 w-2.5 rounded-full border border-obsidian/20"
                  style={{ backgroundColor: color.hex }}
                />
                {color.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Variant Size Attribute */}
      <div className="border-t border-sand-border pt-6">
        <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] text-obsidian">
          Size / Fit
        </h3>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {allSizes.map((size) => {
            const active = selectedSize === size;
            return (
              <button
                key={size}
                type="button"
                onClick={() => updateParams({ size: active ? null : size })}
                className={cn(
                  "rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition cursor-pointer",
                  active
                    ? "border-crimson-800 bg-crimson-800 text-white"
                    : "border-sand-border bg-ivory text-obsidian hover:border-crimson-800/50"
                )}
              >
                {size}
              </button>
            );
          })}
        </div>
      </div>

      {activeFilterCount > 0 && (
        <div className="border-t border-sand-border pt-5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            fullWidth
            onClick={clearAllFilters}
          >
            Reset All Filters
          </Button>
        </div>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      {/* Editorial Header */}
      <div className="border-b border-sand-border pb-8">
        <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-crimson-800">
          Trendy Turn · Catalog
        </p>
        <div className="mt-2 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-serif text-3xl font-semibold tracking-tight text-obsidian sm:text-5xl">
              {selectedCategory || "All Daily Finds"}
            </h1>
            <p className="mt-2 max-w-xl text-sm text-plum-muted">
              Curated daily-life gadgets, car &amp; home utility tools, flower
              claw clips, watches, and ready-to-gift hampers.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="inline-flex items-center gap-2 rounded-full border border-sand-border bg-ivory px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-obsidian hover:border-crimson-800 lg:hidden cursor-pointer"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Filters {activeFilterCount > 0 && `(${activeFilterCount})`}
            </button>

            <div className="flex items-center gap-2">
              <label
                htmlFor="catalog-sort"
                className="text-[11px] font-semibold uppercase tracking-[0.16em] text-plum-muted"
              >
                Sort
              </label>
              <select
                id="catalog-sort"
                value={sortBy}
                onChange={(e) => updateParams({ sort: e.target.value })}
                className="rounded-full border border-sand-border bg-ivory px-4 py-2 text-xs font-semibold text-obsidian focus:border-crimson-800 focus:outline-none cursor-pointer"
              >
                <option value="popular">Popular</option>
                <option value="newest">Newest</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>
        </div>

        {/* Active Filter Chips */}
        {activeFilterCount > 0 && (
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-plum-muted">
              Active:
            </span>
            {searchQuery && (
              <button
                type="button"
                onClick={() => updateParams({ q: null })}
                className="inline-flex items-center gap-1.5 rounded-full bg-crimson-100 px-3 py-1 text-xs font-medium text-crimson-900 cursor-pointer"
              >
                Search: &ldquo;{searchQuery}&rdquo; <X className="h-3 w-3" />
              </button>
            )}
            {selectedCategory && (
              <button
                type="button"
                onClick={() => updateParams({ category: null })}
                className="inline-flex items-center gap-1.5 rounded-full bg-crimson-100 px-3 py-1 text-xs font-medium text-crimson-900 cursor-pointer"
              >
                {selectedCategory} <X className="h-3 w-3" />
              </button>
            )}
            {selectedCollection && (
              <button
                type="button"
                onClick={() => updateParams({ collection: null })}
                className="inline-flex items-center gap-1.5 rounded-full bg-crimson-100 px-3 py-1 text-xs font-medium text-crimson-900 cursor-pointer"
              >
                {COLLECTIONS.find((c) => c.slug === selectedCollection)?.title ??
                  selectedCollection}{" "}
                <X className="h-3 w-3" />
              </button>
            )}
            {selectedColor && (
              <button
                type="button"
                onClick={() => updateParams({ color: null })}
                className="inline-flex items-center gap-1.5 rounded-full bg-crimson-100 px-3 py-1 text-xs font-medium text-crimson-900 cursor-pointer"
              >
                {selectedColor} <X className="h-3 w-3" />
              </button>
            )}
            {selectedSize && (
              <button
                type="button"
                onClick={() => updateParams({ size: null })}
                className="inline-flex items-center gap-1.5 rounded-full bg-crimson-100 px-3 py-1 text-xs font-medium text-crimson-900 cursor-pointer"
              >
                Size: {selectedSize} <X className="h-3 w-3" />
              </button>
            )}
            {inStockOnly && (
              <button
                type="button"
                onClick={() => updateParams({ inStock: null })}
                className="inline-flex items-center gap-1.5 rounded-full bg-crimson-100 px-3 py-1 text-xs font-medium text-crimson-900 cursor-pointer"
              >
                In Stock Only <X className="h-3 w-3" />
              </button>
            )}
            {maxPrice < MAX_CATALOG_PRICE && (
              <button
                type="button"
                onClick={() => updateParams({ maxPrice: null })}
                className="inline-flex items-center gap-1.5 rounded-full bg-crimson-100 px-3 py-1 text-xs font-medium text-crimson-900 cursor-pointer"
              >
                Under {formatCurrency(maxPrice)} <X className="h-3 w-3" />
              </button>
            )}
            <button
              type="button"
              onClick={clearAllFilters}
              className="text-xs font-semibold text-crimson-800 hover:underline cursor-pointer"
            >
              Clear all
            </button>
          </div>
        )}
      </div>

      {/* Main Layout: Sidebar + Grid */}
      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-24 rounded-2xl border border-sand-border bg-alabaster/45 p-6">
            <FilterPanel />
          </div>
        </aside>

        <div className="lg:col-span-9">
          <div className="mb-6 flex items-center justify-between text-xs text-plum-muted">
            <span>
              Showing <strong className="text-obsidian">{filteredProducts.length}</strong>{" "}
              {filteredProducts.length === 1 ? "piece" : "pieces"}
            </span>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="rounded-xl border border-dashed border-sand-border bg-alabaster/45 p-12 text-center">
              <h2 className="font-serif text-2xl font-semibold text-obsidian">
                No pieces match this exact curation
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-plum-muted">
                Adjust your price range, color palette, or availability toggles
                to discover our full seasonal lineup.
              </p>
              <div className="mt-6">
                <Button variant="crimson" onClick={clearAllFilters}>
                  Reset Filters
                </Button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 xl:grid-cols-3">
              {filteredProducts.map((product, idx) => (
                <ProductCard key={product.id} product={product} index={idx} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filters Drawer */}
      <Drawer
        isOpen={mobileFiltersOpen}
        onClose={() => setMobileFiltersOpen(false)}
        side="left"
        title="Filter Catalog"
        subtitle={`${filteredProducts.length} pieces matching`}
        footer={
          <Button
            variant="crimson"
            fullWidth
            onClick={() => setMobileFiltersOpen(false)}
          >
            View {filteredProducts.length} Pieces
          </Button>
        }
      >
        <FilterPanel />
      </Drawer>
    </div>
  );
}
