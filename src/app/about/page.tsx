import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BUSINESS_INFO } from "@/lib/business";

export const metadata: Metadata = {
  title: "About Us | TRENDY TURN — Online Shoppy",
  description:
    "Learn about Trendy Turn (Online Shoppy) — curated daily utility gadgets, car & home care essentials, watches, and lifestyle accessories delivered across India.",
};

export default function AboutPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:py-20">
      <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-crimson-800">
        About Our Store
      </p>
      <h1 className="mt-2 font-serif text-4xl font-semibold text-obsidian">
        About {BUSINESS_INFO.brandName}
      </h1>
      <p className="mt-2 text-xs text-plum-muted">
        {BUSINESS_INFO.tradeName} · Pan-India Direct-to-Consumer Storefront
      </p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-plum-muted">
        <section>
          <h2 className="font-serif text-xl font-semibold text-obsidian">
            Who We Are
          </h2>
          <p className="mt-2">
            Trendy Turn (Online Shoppy) is an India-based online retail store
            focused on practical, high-utility daily-life products—including
            cordless car &amp; home pressure washers, manual snow-foam sprayers,
            inflatable home loungers, minimalist watches, and everyday hair
            accessories.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-xl font-semibold text-obsidian">
            Transparent INR Pricing &amp; Quality Checks
          </h2>
          <p className="mt-2">
            Every product listed on Trendy Turn is priced transparently in
            Indian Rupees (INR ₹) inclusive of applicable GST, inspected prior
            to dispatch, and shipped across serviceable Indian pin codes via
            trusted courier partners.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-xl font-semibold text-obsidian">
            Payments &amp; Support
          </h2>
          <p className="mt-2">
            We accept prepaid payments via UPI, NetBanking, and Debit/Credit
            Cards processed securely through Razorpay. For any assistance, reach
            us at{" "}
            <a
              href={`mailto:${BUSINESS_INFO.supportEmail}`}
              className="font-semibold text-crimson-800 hover:underline"
            >
              {BUSINESS_INFO.supportEmail}
            </a>{" "}
            or visit our{" "}
            <Link
              href="/contact"
              className="font-semibold text-crimson-800 hover:underline"
            >
              Contact Us
            </Link>{" "}
            page.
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
