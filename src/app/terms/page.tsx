import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "Terms of Service | TRENDY TURN — Online Shoppy",
  description: "Terms and conditions governing use of the Trendy Turn storefront.",
};

export default function TermsPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:py-20">
      <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-crimson-800">
        Legal Documentation
      </p>
      <h1 className="mt-2 font-serif text-4xl font-semibold text-obsidian">
        Terms of Service
      </h1>
      <p className="mt-2 text-xs text-plum-muted">
        Last updated: December 2026 · Trendy Turn (Online Shoppy)
      </p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-plum-muted">
        <section>
          <h2 className="font-serif text-xl font-semibold text-obsidian">
            1. Editorial Storefront &amp; Availability
          </h2>
          <p className="mt-2">
            All daily-life gadgets, utility tools, accessories, and curated gift
            hampers shown on Trendy Turn are offered subject to real-time
            variant availability reflected on each product page.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-xl font-semibold text-obsidian">
            2. Pricing &amp; Privilege Codes
          </h2>
          <p className="mt-2">
            Prices are displayed in Indian Rupees (INR ₹) and are inclusive of
            applicable GST. Promotional privilege codes (such as welcome offers)
            apply exclusively to eligible full-price and curated items prior to
            order confirmation.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-xl font-semibold text-obsidian">
            3. Intellectual Property
          </h2>
          <p className="mt-2">
            The Trendy Turn emblem, wordmark, photography, and editorial copy
            remain the exclusive property of Trendy Turn · Online Shoppy.
          </p>
        </section>
      </div>

      <div className="mt-10 border-t border-sand-border pt-6">
        <Link
          href="/shop"
          className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-crimson-800 hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Return to Catalog
        </Link>
      </div>
    </article>
  );
}
