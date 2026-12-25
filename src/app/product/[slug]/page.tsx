import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { fetchStorefrontProductBySlug } from "@/lib/supabase/queries";
import { getSiteUrl } from "@/lib/supabase/config";
import { ProductDetailClient } from "@/components/product/ProductDetailClient";

export const revalidate = 3600;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { product } = await fetchStorefrontProductBySlug(slug);
  if (!product) {
    return { title: "Product Not Found" };
  }

  const siteUrl = getSiteUrl();
  const productUrl = `${siteUrl}/product/${product.slug}`;
  const primaryImage = product.images[0] ?? "/images/brand-logo-emblem.jpg";
  const absoluteImage = primaryImage.startsWith("http")
    ? primaryImage
    : `${siteUrl}${primaryImage}`;

  return {
    title: product.name,
    description: product.description,
    alternates: {
      canonical: productUrl,
    },
    openGraph: {
      title: `${product.name} — ₹${product.price} | TRENDY TURN`,
      description: product.description,
      url: productUrl,
      type: "website",
      siteName: "TRENDY TURN",
      images: [
        {
          url: absoluteImage,
          width: 900,
          height: 1125,
          alt: product.name,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${product.name} — ₹${product.price}`,
      description: product.description,
      images: [absoluteImage],
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { product, related } = await fetchStorefrontProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const siteUrl = getSiteUrl();
  const productImages = product.images.map((img) =>
    img.startsWith("http") ? img : `${siteUrl}${img}`
  );

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    image: productImages,
    description: product.description,
    sku: product.id,
    brand: {
      "@type": "Brand",
      name: "Trendy Turn",
    },
    category: product.category,
    offers: {
      "@type": "Offer",
      url: `${siteUrl}/product/${product.slug}`,
      priceCurrency: "INR",
      price: product.price,
      availability: product.inStock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: {
        "@type": "Organization",
        name: "Trendy Turn",
      },
    },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: product.rating,
      reviewCount: product.reviewCount,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(productJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <ProductDetailClient product={product} relatedProducts={related} />
    </>
  );
}
