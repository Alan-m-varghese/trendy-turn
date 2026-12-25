"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Search, Sparkles, X } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { useStore } from "@/context/StoreContext";
import { CATEGORIES, MOCK_PRODUCTS } from "@/data/mockProducts";
import { getCachedClientCatalog } from "@/lib/catalog-cache";
import { Product } from "@/types";
import { formatCurrency } from "@/lib/utils";

const TRENDING_QUERIES = [
  "Foam Sprayer",
  "Flower Claw Clips",
  "Inflatable Sofa",
  "Arabic Watch",
  "Pressure Washer",
];

export function SearchModal() {
  const { isSearchOpen, closeSearch } = useStore();
  const [query, setQuery] = useState("");
  const [catalog, setCatalog] = useState<Product[]>(MOCK_PRODUCTS);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isSearchOpen) return;
    let cancelled = false;
    setLoading(true);
    getCachedClientCatalog()
      .then((list) => {
        if (!cancelled && list.length > 0) {
          setCatalog(list);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isSearchOpen]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return catalog.filter((p) => p.isBestSeller).slice(0, 4);

    return catalog
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.subtitle.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [query, catalog]);

  const handleClose = () => {
    closeSearch();
    setQuery("");
  };

  return (
    <Modal
      isOpen={isSearchOpen}
      onClose={handleClose}
      maxWidthClass="max-w-3xl"
    >
      <div className="p-5 sm:p-6">
        <div className="flex items-center gap-3 rounded-2xl border border-sand-border bg-alabaster/70 px-4 py-3 focus-within:border-crimson-800">
          <Search className="h-5 w-5 text-crimson-800 shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search foam sprayer, claw clips, inflatable sofa, watches..."
            className="w-full bg-transparent text-sm text-obsidian placeholder:text-plum-muted focus:outline-none sm:text-base"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="rounded-full p-1 text-plum-muted hover:bg-sand-border/60 hover:text-obsidian cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={handleClose}
            className="rounded-lg border border-sand-border bg-ivory px-2.5 py-1 text-[10px] font-semibold uppercase tracking-widest text-plum-muted hover:text-obsidian cursor-pointer"
          >
            Esc
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-plum-muted">
            <Sparkles className="h-3 w-3 text-crimson-800" />
            Trending:
          </span>
          {TRENDING_QUERIES.map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => setQuery(term)}
              className="rounded-full border border-sand-border bg-ivory px-3 py-1 text-xs font-medium text-obsidian transition hover:border-crimson-800 hover:text-crimson-800 cursor-pointer"
            >
              {term}
            </button>
          ))}
        </div>

        <div className="mt-6">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-plum-muted">
              {loading
                ? "Refreshing catalog..."
                : query.trim()
                  ? `Matching Pieces (${results.length})`
                  : "Curated Best Sellers"}
            </p>
            <Link
              href={
                query.trim()
                  ? `/shop?q=${encodeURIComponent(query.trim())}`
                  : "/shop"
              }
              onClick={handleClose}
              className="inline-flex items-center gap-1 text-xs font-semibold text-crimson-800 hover:underline"
            >
              View full catalog <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {results.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-sand-border bg-alabaster/40 p-8 text-center">
              <p className="font-serif text-lg text-obsidian">
                No pieces matched &ldquo;{query}&rdquo;
              </p>
              <p className="mt-1 text-xs text-plum-muted">
                Browse by category below or explore our full catalog.
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {CATEGORIES.map((cat) => (
                  <Link
                    key={cat}
                    href={`/shop?category=${encodeURIComponent(cat)}`}
                    onClick={handleClose}
                    className="rounded-full border border-sand-border bg-ivory px-3.5 py-1.5 text-xs font-semibold text-obsidian hover:border-crimson-800 hover:text-crimson-800"
                  >
                    {cat}
                  </Link>
                ))}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {results.map((product) => (
                <Link
                  key={product.id}
                  href={`/product/${product.slug}`}
                  onClick={handleClose}
                  className="group flex items-center gap-3.5 rounded-xl border border-sand-border/80 bg-ivory p-2.5 transition hover:border-crimson-800/50 hover:bg-alabaster/50"
                >
                  <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-lg bg-alabaster">
                    <Image
                      src={product.images[0]}
                      alt={product.name}
                      fill
                      sizes="64px"
                      className="object-cover transition duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-plum-muted">
                      {product.category}
                    </p>
                    <h3 className="truncate font-serif text-base font-semibold text-obsidian group-hover:text-crimson-800">
                      {product.name}
                    </h3>
                    <p className="mt-0.5 text-xs font-semibold text-crimson-800">
                      {formatCurrency(product.price)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
