"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Heart, Plus, Check } from "lucide-react";
import { Product } from "@/types";
import { Badge } from "@/components/ui/Badge";
import { useStore } from "@/context/StoreContext";
import { cn, formatCurrency } from "@/lib/utils";

interface ProductCardProps {
  product: Product;
  index?: number;
}

export function ProductCard({ product, index = 0 }: ProductCardProps) {
  const { addToCart, openCart, toggleWishlist, isWishlisted } = useStore();
  const [justAdded, setJustAdded] = useState(false);
  const [hovered, setHovered] = useState(false);

  const wishlisted = isWishlisted(product.id);
  const primaryImage = product.images[0];
  const secondaryImage = product.images[1] ?? product.images[0];

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!product.inStock) return;

    const firstAvailableVariant =
      product.variantMatrix.find((v) => v.stock > 0) ?? null;
    const defaultColor =
      firstAvailableVariant?.color ?? product.colors[0]?.name ?? "Signature";
    const defaultSize =
      firstAvailableVariant?.size ?? product.sizes[0]?.label ?? "One Size";
    const colorObj = product.colors.find((c) => c.name === defaultColor);

    addToCart({
      productId: product.id,
      variantId: firstAvailableVariant?.variantId,
      slug: product.slug,
      name: product.name,
      image: primaryImage,
      price: firstAvailableVariant?.price ?? product.price,
      color: defaultColor,
      colorHex: colorObj?.hex ?? "#7A0D09",
      size: defaultSize,
      quantity: 1,
    });

    setJustAdded(true);
    setTimeout(() => {
      setJustAdded(false);
      openCart();
    }, 320);
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product.id);
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.4, delay: Math.min(index * 0.05, 0.25) }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="group flex flex-col"
    >
      <Link
        href={`/product/${product.slug}`}
        className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl border border-sand-border/80 bg-alabaster"
      >
        <Image
          src={primaryImage}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className={cn(
            "object-cover transition-all duration-700 ease-out",
            hovered && secondaryImage !== primaryImage
              ? "scale-105 opacity-0"
              : "group-hover:scale-105"
          )}
        />
        {secondaryImage !== primaryImage && (
          <Image
            src={secondaryImage}
            alt={`${product.name} alternate view`}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className={cn(
              "object-cover transition-all duration-700 ease-out",
              hovered ? "scale-105 opacity-100" : "scale-100 opacity-0"
            )}
          />
        )}

        {/* Top Badges & Wishlist */}
        <div className="absolute inset-x-3 top-3 z-10 flex items-start justify-between gap-2">
          <div>
            {!product.inStock ? (
              <Badge tone="obsidian">Sold Out</Badge>
            ) : product.badge ? (
              <Badge
                tone={
                  product.badge === "Best Seller"
                    ? "crimson"
                    : product.badge === "New Arrival"
                      ? "ivory"
                      : "amber"
                }
              >
                {product.badge}
              </Badge>
            ) : null}
          </div>

          <button
            type="button"
            onClick={handleWishlist}
            aria-label={
              wishlisted
                ? `Remove ${product.name} from wishlist`
                : `Save ${product.name} to wishlist`
            }
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-md transition-all duration-200 cursor-pointer",
              wishlisted
                ? "border-crimson-800 bg-crimson-800 text-white shadow-sm"
                : "border-sand-border bg-ivory/85 text-obsidian hover:border-crimson-800 hover:text-crimson-800"
            )}
          >
            <Heart
              className={cn("h-4 w-4", wishlisted && "fill-current")}
            />
          </button>
        </div>

        {/* Quick Add Bar */}
        <div className="pointer-events-none absolute inset-x-3 bottom-3 z-10 translate-y-2 opacity-0 transition-all duration-300 group-hover:pointer-events-auto group-hover:translate-y-0 group-hover:opacity-100">
          <button
            type="button"
            disabled={!product.inStock}
            onClick={handleQuickAdd}
            className={cn(
              "flex w-full items-center justify-center gap-2 rounded-full py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] shadow-lg backdrop-blur-md transition-colors cursor-pointer",
              !product.inStock
                ? "bg-obsidian/70 text-white/75 cursor-not-allowed"
                : justAdded
                  ? "bg-crimson-800 text-white"
                  : "bg-ivory/95 text-obsidian hover:bg-crimson-800 hover:text-white"
            )}
          >
            {!product.inStock ? (
              "Waitlist Only"
            ) : justAdded ? (
              <>
                <Check className="h-3.5 w-3.5" /> Added to Bag
              </>
            ) : (
              <>
                <Plus className="h-3.5 w-3.5" /> Quick Add
              </>
            )}
          </button>
        </div>
      </Link>

      {/* Metadata */}
      <div className="mt-3.5 flex flex-1 flex-col justify-between gap-2 px-0.5">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-plum-muted">
              {product.category}
            </span>
            <div className="flex items-center gap-1.5">
              {product.colors.slice(0, 3).map((c) => (
                <span
                  key={c.name}
                  title={c.name}
                  className={cn(
                    "h-3 w-3 rounded-full border border-obsidian/15",
                    !c.inStock && "opacity-35"
                  )}
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
          </div>

          <Link
            href={`/product/${product.slug}`}
            className="mt-1 block font-serif text-lg font-semibold leading-snug text-obsidian transition-colors group-hover:text-crimson-800"
          >
            {product.name}
          </Link>
          <p className="text-xs text-plum-muted">{product.subtitle}</p>
        </div>

        <div className="flex items-baseline gap-2 pt-0.5">
          <span className="text-sm font-semibold text-obsidian">
            {formatCurrency(product.price)}
          </span>
          {product.compareAtPrice && (
            <span className="text-xs text-plum-muted line-through">
              {formatCurrency(product.compareAtPrice)}
            </span>
          )}
        </div>
      </div>
    </motion.article>
  );
}
