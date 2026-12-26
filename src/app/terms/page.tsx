import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BUSINESS_INFO } from "@/lib/business";

export const metadata: Metadata = {
  title: "Terms & Conditions | TRENDY TURN — Online Shoppy",
  description:
    "Terms and conditions governing purchases and use of the Trendy Turn storefront in India.",
};

export default function TermsPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:py-20">
      <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-crimson-800">
        Legal Documentation
      </p>
      <h1 className="mt-2 font-serif text-4xl font-semibold text-obsidian">
        Terms &amp; Conditions
      </h1>
      <p className="mt-2 text-xs text-plum-muted">
        Last updated: December 2026 · {BUSINESS_INFO.tradeName}
      </p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-plum-muted">
        <section>
          <h2 className="font-serif text-xl font-semibold text-obsidian">
            1. Acceptance &amp; Storefront Scope
          </h2>
          <p className="mt-2">
            By accessing or purchasing from Trendy Turn (Online Shoppy), you
            agree to be bound by these Terms &amp; Conditions as well as our{" "}
            <Link
              href="/privacy-policy"
              className="text-crimson-800 hover:underline"
            >
              Privacy Policy
            </Link>{" "}
            and{" "}
            <Link
              href="/refund-shipping-policy"
              className="text-crimson-800 hover:underline"
            >
              Refund &amp; Shipping Policy
            </Link>
            . All products listed are subject to live stock availability.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-xl font-semibold text-obsidian">
            2. Pricing, GST &amp; Prepaid Orders
          </h2>
          <p className="mt-2">
            All product prices are listed in Indian Rupees (INR ₹) and are
            inclusive of applicable GST. Orders are confirmed only upon
            successful prepaid payment authorization via Razorpay (UPI,
            NetBanking, or Debit/Credit Cards). Cash on Delivery (COD) is not
            offered.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-xl font-semibold text-obsidian">
            3. Order Acceptance &amp; Accuracy of Information
          </h2>
          <p className="mt-2">
            Customers must provide accurate delivery addresses, PIN codes, and
            active mobile numbers at checkout. Trendy Turn reserves the right to
            cancel and refund an order in full if stock becomes unavailable,
            pricing errors occur, or a pin code is unserviceable.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-xl font-semibold text-obsidian">
            4. Intellectual Property
          </h2>
          <p className="mt-2">
            The Trendy Turn emblem, wordmark, product copy, and site design
            remain the property of {BUSINESS_INFO.tradeName} and may not be
            reproduced without permission.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-xl font-semibold text-obsidian">
            5. Governing Law &amp; Grievance Contact
          </h2>
          <p className="mt-2">
            These terms are governed by the laws of India. For disputes,
            cancellations, or support requests, contact{" "}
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
