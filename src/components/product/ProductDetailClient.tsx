"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  ChevronDown,
  Heart,
  Lock,
  Minus,
  PackageCheck,
  Plus,
  ShoppingBag,
  Star,
  Truck,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { Product } from "@/types";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { ProductCard } from "@/components/product/ProductCard";
import { useStore } from "@/context/StoreContext";
import { cn, formatCurrency } from "@/lib/utils";

interface ProductDetailClientProps {
  product: Product;
  relatedProducts: Product[];
}

export function ProductDetailClient({
  product,
  relatedProducts,
}: ProductDetailClientProps) {
  const router = useRouter();
  const { addToCart, openCart, toggleWishlist, isWishlisted } = useStore();

  const initialVariant =
    product.variantMatrix.find((v) => v.stock > 0) ?? product.variantMatrix[0];

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });

  const [selectedColor, setSelectedColor] = useState(
    initialVariant?.color ?? product.colors[0]?.name ?? "Signature"
  );
  const [selectedSize, setSelectedSize] = useState(
    initialVariant?.size ?? product.sizes[0]?.label ?? "One Size"
  );
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [openTab, setOpenTab] = useState<"details" | "materials" | "shipping">(
    "details"
  );

  const wishlisted = isWishlisted(product.id);

  // Determine stock & variant for current color+size combination
  const currentVariant = useMemo(() => {
    return product.variantMatrix.find(
      (v) => v.color === selectedColor && v.size === selectedSize
    );
  }, [product.variantMatrix, selectedColor, selectedSize]);

  const currentStock = useMemo(() => {
    return currentVariant ? currentVariant.stock : product.inStock ? 5 : 0;
  }, [currentVariant, product.inStock]);

  const activeUnitPrice = currentVariant?.price ?? product.price;

  const isComboAvailable = currentStock > 0;

  const isSizeAvailableForColor = (sizeLabel: string) => {
    const match = product.variantMatrix.find(
      (v) => v.color === selectedColor && v.size === sizeLabel
    );
    return match ? match.stock > 0 : false;
  };

  const isColorAvailableOverall = (colorName: string) => {
    return product.variantMatrix.some(
      (v) => v.color === colorName && v.stock > 0
    );
  };

  const handleSelectColor = (colorName: string) => {
    setSelectedColor(colorName);
    const matchingSize = product.variantMatrix.find(
      (v) => v.color === colorName && v.size === selectedSize && v.stock > 0
    );
    if (!matchingSize) {
      const firstAvailableForColor = product.variantMatrix.find(
        (v) => v.color === colorName && v.stock > 0
      );
      if (firstAvailableForColor) {
        setSelectedSize(firstAvailableForColor.size);
      }
    }
    setQuantity(1);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isZoomed) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setZoomOrigin({ x, y });
  };

  const colorObj = product.colors.find((c) => c.name === selectedColor);

  const handleAddToCart = () => {
    if (!isComboAvailable) return;
    addToCart({
      productId: product.id,
      variantId: currentVariant?.variantId,
      slug: product.slug,
      name: product.name,
      image: product.images[0],
      price: activeUnitPrice,
      color: selectedColor,
      colorHex: colorObj?.hex ?? "#7A0D09",
      size: selectedSize,
      quantity,
    });
    setAddedFeedback(true);
    setTimeout(() => {
      setAddedFeedback(false);
      openCart();
    }, 350);
  };

  const handleBuyNow = () => {
    if (!isComboAvailable) return;
    addToCart({
      productId: product.id,
      variantId: currentVariant?.variantId,
      slug: product.slug,
      name: product.name,
      image: product.images[0],
      price: activeUnitPrice,
      color: selectedColor,
      colorHex: colorObj?.hex ?? "#7A0D09",
      size: selectedSize,
      quantity,
    });
    router.push("/checkout");
  };

  const tabs = [
    {
      id: "details" as const,
      title: "Product Details & Architecture",
      content: (
        <ul className="space-y-2 text-sm text-plum-muted">
          {product.details.map((line) => (
            <li key={line} className="flex items-start gap-2.5">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-crimson-800" />
              <span>{line}</span>
            </li>
          ))}
        </ul>
      ),
    },
    {
      id: "materials" as const,
      title: "Materials & Atelier Care",
      content: (
        <ul className="space-y-2 text-sm text-plum-muted">
          {product.materialsAndCare.map((line) => (
            <li key={line} className="flex items-start gap-2.5">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-warm" />
              <span>{line}</span>
            </li>
          ))}
        </ul>
      ),
    },
    {
      id: "shipping" as const,
      title: "Shipping & Dispatch Policy",
      content: (
        <p className="text-sm leading-relaxed text-plum-muted">
          {product.shippingAndReturns}
        </p>
      ),
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-14">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-8 flex flex-wrap items-center gap-2 text-xs text-plum-muted"
      >
        <Link href="/" className="hover:text-crimson-800">
          Home
        </Link>
        <span>/</span>
        <Link href="/shop" className="hover:text-crimson-800">
          Shop
        </Link>
        <span>/</span>
        <Link
          href={`/shop?category=${encodeURIComponent(product.category)}`}
          className="hover:text-crimson-800"
        >
          {product.category}
        </Link>
        <span>/</span>
        <span className="font-semibold text-obsidian">{product.name}</span>
      </nav>

      {/* Main Split View */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
        {/* Left: High-Res Gallery with Thumbnail Switcher & Zoom */}
        <div className="lg:col-span-7 space-y-4">
          <div
            onClick={() => setIsZoomed((prev) => !prev)}
            onMouseMove={handleMouseMove}
            onMouseLeave={() => setIsZoomed(false)}
            className={cn(
              "relative aspect-[4/5] w-full overflow-hidden rounded-xl border border-sand-border bg-alabaster select-none",
              isZoomed ? "cursor-zoom-out" : "cursor-zoom-in"
            )}
          >
            <Image
              src={product.images[activeImageIdx] ?? product.images[0]}
              alt={`${product.name} — view ${activeImageIdx + 1}`}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 58vw"
              className="object-cover transition-transform duration-300 ease-out"
              style={
                isZoomed
                  ? {
                      transform: "scale(1.85)",
                      transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                    }
                  : undefined
              }
            />

            {/* Top Left Badge */}
            <div className="absolute left-4 top-4 z-10 flex items-center gap-2">
              {!product.inStock ? (
                <Badge tone="obsidian">Sold Out</Badge>
              ) : product.badge ? (
                <Badge tone="crimson">{product.badge}</Badge>
              ) : null}
            </div>

            {/* Zoom Hint Pill */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsZoomed((prev) => !prev);
              }}
              aria-label={isZoomed ? "Zoom out" : "Zoom in"}
              className="absolute bottom-4 right-4 z-10 inline-flex items-center gap-1.5 rounded-full border border-sand-border bg-ivory/90 px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-obsidian backdrop-blur-md transition hover:bg-ivory cursor-pointer"
            >
              {isZoomed ? (
                <>
                  <ZoomOut className="h-3.5 w-3.5" /> Reset Zoom
                </>
              ) : (
                <>
                  <ZoomIn className="h-3.5 w-3.5" /> Inspect Detail
                </>
              )}
            </button>
          </div>

          {/* Thumbnail Switcher */}
          <div className="grid grid-cols-4 gap-3 sm:grid-cols-5">
            {product.images.map((img, idx) => (
              <button
                key={`${img}-${idx}`}
                type="button"
                onClick={() => {
                  setActiveImageIdx(idx);
                  setIsZoomed(false);
                }}
                aria-label={`View image ${idx + 1}`}
                className={cn(
                  "relative aspect-square overflow-hidden rounded-2xl border-2 bg-alabaster transition cursor-pointer",
                  activeImageIdx === idx
                    ? "border-crimson-800 shadow-sm"
                    : "border-sand-border opacity-70 hover:opacity-100"
                )}
              >
                <Image
                  src={img}
                  alt={`${product.name} thumbnail ${idx + 1}`}
                  fill
                  sizes="120px"
                  className="object-cover"
                />
              </button>
            ))}
          </div>
        </div>

        {/* Right: Product Info, Variants & CTAs */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 space-y-6">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-crimson-800">
                  {product.category}
                </span>
                <div className="flex items-center gap-1.5 text-xs text-obsidian">
                  <Star className="h-3.5 w-3.5 fill-amber-warm text-amber-warm" />
                  <span className="font-semibold">{product.rating}</span>
                  <span className="text-plum-muted">
                    ({product.reviewCount} reviews)
                  </span>
                </div>
              </div>

              <h1 className="mt-2 font-serif text-3xl font-semibold leading-tight text-obsidian sm:text-4xl">
                {product.name}
              </h1>
              <p className="mt-1 text-sm text-plum-muted">{product.subtitle}</p>

              <div className="mt-4 flex items-baseline gap-3">
                <span className="text-2xl font-semibold text-obsidian">
                  {formatCurrency(activeUnitPrice)}
                </span>
                {product.compareAtPrice && (
                  <span className="text-base text-plum-muted line-through">
                    {formatCurrency(product.compareAtPrice)}
                  </span>
                )}
                {isComboAvailable ? (
                  <span className="ml-auto text-[11px] font-semibold uppercase tracking-[0.14em] text-crimson-800">
                    {currentStock <= 5
                      ? `Only ${currentStock} left`
                      : "In Stock · Ready to Ship"}
                  </span>
                ) : (
                  <span className="ml-auto text-[11px] font-semibold uppercase tracking-[0.14em] text-plum-muted">
                    Out of Stock
                  </span>
                )}
              </div>
            </div>

            <p className="text-sm leading-relaxed text-plum-muted">
              {product.description}
            </p>

            {/* Color Selector */}
            <div className="border-t border-sand-border pt-5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold uppercase tracking-[0.18em] text-obsidian">
                  Color
                </span>
                <span className="font-medium text-plum-muted">
                  {selectedColor}
                </span>
              </div>
              <div className="mt-3 flex flex-wrap gap-3">
                {product.colors.map((color) => {
                  const available = isColorAvailableOverall(color.name);
                  const active = selectedColor === color.name;
                  return (
                    <button
                      key={color.name}
                      type="button"
                      disabled={!available}
                      onClick={() => handleSelectColor(color.name)}
                      aria-label={`Color: ${color.name}${!available ? " (Out of stock)" : ""}`}
                      className={cn(
                        "relative flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-medium transition",
                        active
                          ? "border-crimson-800 bg-crimson-50 text-crimson-900 ring-1 ring-crimson-800"
                          : "border-sand-border bg-ivory text-obsidian hover:border-obsidian/40",
                        !available
                          ? "cursor-not-allowed opacity-40 line-through"
                          : "cursor-pointer"
                      )}
                    >
                      <span
                        className="h-3.5 w-3.5 rounded-full border border-obsidian/20"
                        style={{ backgroundColor: color.hex }}
                      />
                      <span>{color.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Size Selector */}
            <div>
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold uppercase tracking-[0.18em] text-obsidian">
                  Size / Format
                </span>
                <span className="text-plum-muted">Pack / Spec</span>
              </div>
              <div className="mt-3 flex flex-wrap gap-2.5">
                {product.sizes.map((size) => {
                  const available = isSizeAvailableForColor(size.label);
                  const active = selectedSize === size.label;
                  return (
                    <button
                      key={size.label}
                      type="button"
                      disabled={!available}
                      onClick={() => {
                        setSelectedSize(size.label);
                        setQuantity(1);
                      }}
                      className={cn(
                        "relative min-w-14 rounded-xl border px-4 py-2.5 text-xs font-semibold transition",
                        active && available
                          ? "border-crimson-800 bg-crimson-800 text-white"
                          : available
                            ? "border-sand-border bg-ivory text-obsidian hover:border-crimson-800"
                            : "cursor-not-allowed border-sand-border/60 bg-alabaster text-plum-muted/50 line-through"
                      )}
                    >
                      {size.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity Stepper + Action CTAs */}
            <div className="space-y-3 border-t border-sand-border pt-5">
              <div className="flex items-center gap-3">
                {/* Stepper */}
                <div className="inline-flex h-13 items-center rounded-full border border-sand-border bg-alabaster/70 px-1.5">
                  <button
                    type="button"
                    disabled={!isComboAvailable || quantity <= 1}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="flex h-10 w-10 items-center justify-center rounded-full text-obsidian transition hover:bg-ivory disabled:opacity-35 cursor-pointer"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="min-w-8 text-center text-sm font-semibold text-obsidian">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    disabled={!isComboAvailable || quantity >= currentStock}
                    onClick={() =>
                      setQuantity((q) => Math.min(currentStock, q + 1))
                    }
                    aria-label="Increase quantity"
                    className="flex h-10 w-10 items-center justify-center rounded-full text-obsidian transition hover:bg-ivory disabled:opacity-35 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                {/* Add to Cart */}
                <Button
                  type="button"
                  variant="crimson"
                  size="lg"
                  fullWidth
                  disabled={!isComboAvailable}
                  onClick={handleAddToCart}
                >
                  {!isComboAvailable ? (
                    "Currently Unavailable"
                  ) : addedFeedback ? (
                    <>
                      <Check className="h-4 w-4" /> Added to Bag
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="h-4 w-4" /> Add to Bag ·{" "}
                      {formatCurrency(activeUnitPrice * quantity)}
                    </>
                  )}
                </Button>

                {/* Wishlist */}
                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  aria-label="Toggle wishlist"
                  className={cn(
                    "flex h-13 w-13 shrink-0 items-center justify-center rounded-full border transition cursor-pointer",
                    wishlisted
                      ? "border-crimson-800 bg-crimson-800 text-white"
                      : "border-sand-border bg-ivory text-obsidian hover:border-crimson-800 hover:text-crimson-800"
                  )}
                >
                  <Heart
                    className={cn("h-5 w-5", wishlisted && "fill-current")}
                  />
                </button>
              </div>

              <Button
                type="button"
                variant="obsidian"
                size="lg"
                fullWidth
                disabled={!isComboAvailable}
                onClick={handleBuyNow}
              >
                Buy Now — Express Checkout
              </Button>
            </div>

            {/* Editorial Stylist Note */}
            <div className="border-l-2 border-crimson-800 py-1 pl-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-crimson-800">
                Why People Love It
              </p>
              <p className="mt-1 font-serif text-base text-obsidian">
                &ldquo;{product.editorialNote}&rdquo;
              </p>
            </div>

            {/* Collapsible Details / Care / Shipping Tabs */}
            <div className="divide-y divide-sand-border border-y border-sand-border">
              {tabs.map((tab) => {
                const isOpen = openTab === tab.id;
                return (
                  <div key={tab.id}>
                    <button
                      type="button"
                      onClick={() =>
                        setOpenTab(isOpen ? "details" : tab.id)
                      }
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between py-4 text-left text-xs font-bold uppercase tracking-[0.18em] text-obsidian transition hover:text-crimson-800 cursor-pointer"
                    >
                      <span>{tab.title}</span>
                      <ChevronDown
                        className={cn(
                          "h-4 w-4 transition-transform duration-200",
                          isOpen && "rotate-180 text-crimson-800"
                        )}
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.22 }}
                          className="overflow-hidden pb-5"
                        >
                          {tab.content}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>

            {/* Mini Guarantees */}
            <div className="grid grid-cols-3 gap-3 pt-1 text-center text-[11px] text-plum-muted">
              <div className="rounded-xl border border-sand-border bg-alabaster/40 p-3">
                <Truck className="mx-auto h-4 w-4 text-crimson-800" />
                <p className="mt-1.5 font-semibold text-obsidian">
                  Free Over ₹499
                </p>
              </div>
              <div className="rounded-xl border border-sand-border bg-alabaster/40 p-3">
                <Lock className="mx-auto h-4 w-4 text-crimson-800" />
                <p className="mt-1.5 font-semibold text-obsidian">
                  Prepaid Only
                </p>
              </div>
              <div className="rounded-xl border border-sand-border bg-alabaster/40 p-3">
                <PackageCheck className="mx-auto h-4 w-4 text-crimson-800" />
                <p className="mt-1.5 font-semibold text-obsidian">
                  Quality Checked
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-20 border-t border-sand-border pt-16">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-crimson-800">
                Complete The Look
              </p>
              <h2 className="mt-1 font-serif text-3xl font-semibold text-obsidian">
                Pair With Popular Daily Finds
              </h2>
            </div>
            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-crimson-800 hover:underline"
            >
              View All <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {relatedProducts.map((rel, idx) => (
              <ProductCard key={rel.id} product={rel} index={idx} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
