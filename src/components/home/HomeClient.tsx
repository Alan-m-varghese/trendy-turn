"use client";

import React, { useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Award,
  ChevronLeft,
  ChevronRight,
  PackageCheck,
  Quote,
  ShieldCheck,
  Star,
  Truck,
} from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { ProductCard } from "@/components/product/ProductCard";
import { Collection, Product } from "@/types";
import { HeroBannerConfig } from "@/types/admin";
import { TESTIMONIALS } from "@/data/mockProducts";

const TRUST_BADGES = [
  {
    icon: ShieldCheck,
    title: "Prepaid UPI & Cards",
    description:
      "Secure online checkout via Google Pay, PhonePe, Paytm, RuPay, Visa & Mastercard.",
  },
  {
    icon: Truck,
    title: "Free Shipping Over ₹499",
    description:
      "Fast pan-India dispatch with zero hidden delivery charges across serviceable pin codes.",
  },
  {
    icon: PackageCheck,
    title: "Quality Checked",
    description:
      "Every washer, sprayer, lounger & watch is tested and sealed before dispatch.",
  },
  {
    icon: Award,
    title: "Transit Damage Support",
    description:
      "Verified transit damage replacements within 24 hours of delivery with unboxing video.",
  },
];

interface HomeClientProps {
  products: Product[];
  collections: Collection[];
  heroBanner: HeroBannerConfig;
}

export function HomeClient({
  products,
  collections,
  heroBanner,
}: HomeClientProps) {
  const newArrivals = [...products]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
    .slice(0, 4);
  const bestSellers = products.filter((p) => p.isBestSeller);
  const carouselRef = useRef<HTMLDivElement>(null);

  const scrollCarousel = (direction: "left" | "right") => {
    if (!carouselRef.current) return;
    const offset = direction === "left" ? -360 : 360;
    carouselRef.current.scrollBy({ left: offset, behavior: "smooth" });
  };

  return (
    <div className="flex flex-col">
      {/* 1. Main Full-Width Banner with Left Overlay Text */}
      <section className="relative flex min-h-[540px] w-full items-center overflow-hidden border-b border-sand-border bg-crimson-950 sm:min-h-[600px] lg:min-h-[640px]">
        <Image
          src={heroBanner.backgroundImage}
          alt="Trendy Turn daily-life finds"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />

        {/* Directional dark/crimson scrim so left-overlay text stays crisp */}
        <div className="absolute inset-0 bg-gradient-to-r from-obsidian/88 via-obsidian/65 to-obsidian/20 sm:via-obsidian/55 sm:to-transparent" />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-xl space-y-6 text-white"
          >
            <h1 className="font-serif text-4xl font-semibold leading-[1.06] tracking-tight text-white sm:text-6xl lg:text-[4.25rem]">
              {heroBanner.headline}{" "}
              <span className="text-amber-soft">
                {heroBanner.accentHeadline}
              </span>
            </h1>

            <p className="max-w-lg text-sm leading-relaxed text-white/85 sm:text-base">
              {heroBanner.subheadline}
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link href={heroBanner.primaryCtaHref}>
                <Button variant="crimson" size="lg">
                  {heroBanner.primaryCtaLabel} <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              {heroBanner.secondaryCtaLabel && (
                <Link href={heroBanner.secondaryCtaHref}>
                  <Button
                    variant="outline"
                    size="lg"
                    className="border-white/50 text-white hover:border-white hover:bg-white/15 hover:text-white"
                  >
                    {heroBanner.secondaryCtaLabel}
                  </Button>
                </Link>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Metrics Strip Below Hero Section */}
      <section className="border-b border-sand-border bg-alabaster/70">
        <div className="mx-auto grid max-w-7xl grid-cols-3 divide-x divide-sand-border px-4 py-6 text-center sm:px-6 lg:px-8">
          <div className="px-2 sm:px-6">
            <p className="font-serif text-xl font-semibold text-obsidian sm:text-3xl">
              ₹159+
            </p>
            <p className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.14em] text-plum-muted sm:text-xs">
              Daily Essentials
            </p>
          </div>
          <div className="px-2 sm:px-6">
            <p className="font-serif text-xl font-semibold text-obsidian sm:text-3xl">
              UPI / Card
            </p>
            <p className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.14em] text-plum-muted sm:text-xs">
              Prepaid Checkout
            </p>
          </div>
          <div className="px-2 sm:px-6">
            <p className="font-serif text-xl font-semibold text-obsidian sm:text-3xl">
              4.9 / 5
            </p>
            <p className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.14em] text-plum-muted sm:text-xs">
              Client Rating
            </p>
          </div>
        </div>
      </section>

      {/* 2. Featured Collections Grid */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-crimson-800">
              Shop By Category
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-obsidian sm:text-4xl">
              Featured Collections
            </h2>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-obsidian transition hover:text-crimson-800"
          >
            View All Products <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {collections.map((col, idx) => (
            <motion.div
              key={col.slug}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.45, delay: idx * 0.08 }}
            >
              <Link
                href={col.href}
                className="group relative flex aspect-[3/4] w-full flex-col justify-end overflow-hidden rounded-xl border border-sand-border bg-crimson-950 p-6"
              >
                <Image
                  src={col.image}
                  alt={col.title}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition duration-700 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-crimson-950/90 via-crimson-950/30 to-transparent transition duration-500 group-hover:from-crimson-950/95" />

                <div className="relative z-10 space-y-2 text-white">
                  <Badge tone="ivory" className="text-[9px]">
                    {col.tag}
                  </Badge>
                  <h3 className="font-serif text-2xl font-semibold leading-tight">
                    {col.title}
                  </h3>
                  <p className="line-clamp-2 text-xs leading-relaxed text-white/80">
                    {col.subtitle}
                  </p>
                  <span className="inline-flex items-center gap-1.5 pt-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-amber-soft group-hover:translate-x-1 transition-transform">
                    Browse Edit <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 3. Best Sellers Carousel / Grid */}
      <section className="border-y border-sand-border bg-alabaster/60 py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-crimson-800">
                Customer Favorites
              </p>
              <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-obsidian sm:text-4xl">
                Trending Best Sellers
              </h2>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => scrollCarousel("left")}
                  aria-label="Scroll best sellers left"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-sand-border bg-ivory text-obsidian transition hover:border-crimson-800 hover:text-crimson-800 cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollCarousel("right")}
                  aria-label="Scroll best sellers right"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-sand-border bg-ivory text-obsidian transition hover:border-crimson-800 hover:text-crimson-800 cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
              <Link href="/shop?sort=popular">
                <Button variant="outline" size="sm">
                  Shop All
                </Button>
              </Link>
            </div>
          </div>

          <div
            ref={carouselRef}
            className="mt-10 flex snap-x snap-mandatory gap-6 overflow-x-auto pb-4 lg:grid lg:grid-cols-4 lg:overflow-visible lg:pb-0"
          >
            {bestSellers.slice(0, 4).map((product, index) => (
              <div
                key={product.id}
                className="w-[78vw] shrink-0 snap-start sm:w-[46vw] lg:w-auto"
              >
                <ProductCard product={product} index={index} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3B. New Arrivals (Newest Active Products Automatically Shown) */}
      {newArrivals.length > 0 && (
        <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-crimson-800">
                Just Dropped
              </p>
              <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-obsidian sm:text-4xl">
                New Arrivals
              </h2>
            </div>

            <Link
              href="/shop?sort=newest"
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-obsidian transition hover:text-crimson-800"
            >
              View All New <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {newArrivals.map((product, index) => (
              <ProductCard key={product.id} product={product} index={index} />
            ))}
          </div>
        </section>
      )}

      {/* 4. Signature Crimson Story Banner */}
      <section className="bg-crimson-800 text-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-6 px-4 py-12 sm:px-6 md:grid-cols-12 md:gap-10 lg:px-8 lg:py-20">
          <div className="md:col-span-7 lg:col-span-8">
            <h2 className="font-serif text-2xl font-semibold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
              Practical Everyday Finds, Delivered Across India.
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/80 sm:mt-4 sm:text-base">
              Curated daily utility essentials, car &amp; home gadgets, watches,
              and hair accessories—quality-checked before every dispatch.
            </p>
            <div className="mt-6 sm:mt-7">
              <Link href="/shop" className="inline-block w-full sm:w-auto">
                <Button
                  variant="secondary"
                  size="lg"
                  className="w-full bg-white text-crimson-900 hover:bg-amber-soft sm:w-auto"
                >
                  Shop All Products <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>

          <div className="order-first flex justify-start md:order-last md:col-span-5 md:justify-end lg:col-span-4">
            <div className="relative aspect-square w-24 overflow-hidden rounded-xl border border-white/15 sm:w-32 md:w-64 md:rounded-2xl">
              <Image
                src="/images/brand-logo-emblem.jpg"
                alt="Trendy Turn Logo"
                fill
                sizes="(max-width: 768px) 128px, 256px"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 5. Brand Trust Badges */}
      <section className="border-b border-sand-border bg-ivory py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {TRUST_BADGES.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-start gap-4 rounded-xl border border-sand-border bg-alabaster/55 p-6 transition hover:border-crimson-800/35"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-crimson-100 text-crimson-800">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-serif text-lg font-semibold text-obsidian">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-plum-muted">
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. Customer Testimonials */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-crimson-800">
            Verified Buyers
          </p>
          <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-obsidian sm:text-4xl">
            Delivered Across India
          </h2>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((review, idx) => (
            <motion.blockquote
              key={review.id}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-30px" }}
              transition={{ duration: 0.4, delay: idx * 0.08 }}
              className="flex flex-col justify-between rounded-xl border border-sand-border bg-alabaster/45 p-7"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1 text-amber-warm">
                    {Array.from({ length: review.rating }).map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-current" />
                    ))}
                  </div>
                  <Quote className="h-5 w-5 text-crimson-800/35" />
                </div>
                <p className="mt-5 font-serif text-lg leading-relaxed text-obsidian">
                  &ldquo;{review.quote}&rdquo;
                </p>
              </div>

              <footer className="mt-6 border-t border-sand-border pt-4">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-obsidian">
                  {review.name}
                </p>
                <p className="mt-0.5 text-[11px] text-plum-muted">
                  {review.location} · {review.productPurchased}
                </p>
              </footer>
            </motion.blockquote>
          ))}
        </div>
      </section>
    </div>
  );
}
