import React, { Suspense } from "react";
import type { Metadata } from "next";
import { ShopClient } from "@/components/shop/ShopClient";
import { CatalogGridSkeleton } from "@/components/ui/Skeleton";
import { fetchStorefrontProducts } from "@/lib/supabase/queries";
import { getSiteUrl } from "@/lib/supabase/config";

export const revalidate = 3600;

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; collection?: string; q?: string }>;
}): Promise<Metadata> {
  const params = await searchParams;
  const siteUrl = getSiteUrl();

  const category = params.category?.trim();
  const collection = params.collection?.trim();
  const query = params.q?.trim();

  let title = "Shop All Daily Finds";
  let description =
    "Browse daily-life gadgets, 48V car & home washers, foam sprayers, inflatable sofas, watches, flower claw clips, and gift hampers across India.";

  if (query) {
    title = `Search "${query}"`;
    description = `Explore Trendy Turn search results for ${query} with pan-India delivery.`;
  } else if (category) {
    title = `${category} Collection`;
    description = `Shop curated ${category} essentials on Trendy Turn with prepaid UPI & Card checkout and pan-India shipping.`;
  } else if (collection) {
    const label = collection
      .split("-")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");
    title = `${label}`;
    description = `Discover the ${label} edit at Trendy Turn — Online Shoppy.`;
  }

  const canonicalParams = new URLSearchParams();
  if (category) canonicalParams.set("category", category);
  if (collection) canonicalParams.set("collection", collection);
  const qs = canonicalParams.toString();
  const canonicalUrl = `${siteUrl}/shop${qs ? `?${qs}` : ""}`;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `${title} | TRENDY TURN`,
      description,
      url: canonicalUrl,
      type: "website",
      images: [
        {
          url: "/images/hero-daily-finds.jpg",
          width: 1200,
          height: 630,
          alt: `${title} — Trendy Turn`,
        },
      ],
    },
  };
}

export default async function ShopPage() {
  const { products } = await fetchStorefrontProducts();

  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <CatalogGridSkeleton count={6} />
        </div>
      }
    >
      <ShopClient products={products} />
    </Suspense>
  );
}
