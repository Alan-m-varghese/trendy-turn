import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "Refund & Shipping Policy | TRENDY TURN — Online Shoppy",
  description:
    "Prepaid pan-India shipping rates, dispatch timelines, and final-sale / transit-damage replacement policy.",
};

export default function RefundShippingPolicyPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:py-20">
      <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-crimson-800">
        Store Policy
      </p>
      <h1 className="mt-2 font-serif text-4xl font-semibold text-obsidian">
        Refund &amp; Shipping Policy
      </h1>
      <p className="mt-2 text-xs text-plum-muted">
        Last updated: December 2026 · Trendy Turn (Online Shoppy)
      </p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-plum-muted">
        <section>
          <h2 className="font-serif text-xl font-semibold text-obsidian">
            1. Prepaid Orders Only (No Cash on Delivery)
          </h2>
          <p className="mt-2">
            All orders on Trendy Turn are strictly prepaid via UPI (Google Pay,
            PhonePe, Paytm, BHIM), NetBanking, or Debit/Credit Cards (RuPay,
            Visa, Mastercard). Cash on Delivery (COD) is not available.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-xl font-semibold text-obsidian">
            2. Pan-India Express Shipping
          </h2>
          <p className="mt-2">
            Orders totaling ₹499 or more (and select items marked Free
            Shipping, such as Flower Claw Clips &amp; Foam Sprayers) qualify for
            free pan-India Express Courier delivery (2–5 business days). Orders
            under ₹499 carry a flat ₹49 shipping fee. In-stock items are
            quality-checked and dispatched within 24–48 business hours.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-xl font-semibold text-obsidian">
            3. No Returns Policy &amp; Transit Damage Support
          </h2>
          <p className="mt-2">
            All sales are final—we do not offer general returns, refunds, or
            exchanges once an order is dispatched. In the rare event an item
            arrives physically damaged in transit, please contact us within 24
            hours of delivery with a continuous, unedited 360-degree parcel
            unboxing video so we can verify and arrange a replacement.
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
