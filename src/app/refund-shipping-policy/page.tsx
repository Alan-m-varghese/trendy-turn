import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BUSINESS_INFO } from "@/lib/business";

export const metadata: Metadata = {
  title: "Refund, Cancellation & Shipping Policy | TRENDY TURN — Online Shoppy",
  description:
    "Pan-India shipping timelines, pre-dispatch cancellation rules, final-sale policy, and 5–7 business day refund processing for eligible claims.",
};

export default function RefundShippingPolicyPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:py-20">
      <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-crimson-800">
        Store Policy
      </p>
      <h1 className="mt-2 font-serif text-4xl font-semibold text-obsidian">
        Refund, Cancellation &amp; Shipping Policy
      </h1>
      <p className="mt-2 text-xs text-plum-muted">
        Last updated: December 2026 · {BUSINESS_INFO.tradeName}
      </p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-plum-muted">
        <section>
          <h2 className="font-serif text-xl font-semibold text-obsidian">
            1. Prepaid Payment Methods
          </h2>
          <p className="mt-2">
            All orders on Trendy Turn are prepaid via Razorpay using UPI (Google
            Pay, PhonePe, Paytm, BHIM), NetBanking, or Debit/Credit Cards
            (RuPay, Visa, Mastercard). Cash on Delivery (COD) is not supported.
          </p>
        </section>

        <section id="shipping" className="scroll-mt-24">
          <h2 className="font-serif text-xl font-semibold text-obsidian">
            2. Shipping &amp; Delivery Policy
          </h2>
          <ul className="mt-2 list-disc space-y-1.5 pl-5">
            <li>
              <strong className="text-obsidian">Dispatch Time:</strong> In-stock
              orders are quality-checked and dispatched within{" "}
              <strong className="text-obsidian">24–48 business hours</strong>{" "}
              (excluding Sundays and public holidays).
            </li>
            <li>
              <strong className="text-obsidian">Delivery Timeline:</strong>{" "}
              Estimated delivery across India is{" "}
              <strong className="text-obsidian">2–7 business days</strong> from
              dispatch, depending on destination pin code and courier serviceability.
            </li>
            <li>
              <strong className="text-obsidian">Shipping Charges:</strong> Free
              pan-India shipping on orders of ₹499 or more (plus select products
              marked Free Shipping). Orders under ₹499 carry a flat ₹49 shipping
              fee. Optional priority dispatch is ₹149.
            </li>
            <li>
              <strong className="text-obsidian">Tracking:</strong> Courier name
              and tracking ID are emailed as soon as your shipment is dispatched.
            </li>
          </ul>
        </section>

        <section id="refund" className="scroll-mt-24">
          <h2 className="font-serif text-xl font-semibold text-obsidian">
            3. Cancellation, Return &amp; Refund Policy
          </h2>
          <ul className="mt-2 list-disc space-y-1.5 pl-5">
            <li>
              <strong className="text-obsidian">Pre-Dispatch Cancellations:</strong>{" "}
              Orders may be cancelled only before dispatch (prior to courier
              tracking generation) by emailing{" "}
              <a
                href={`mailto:${BUSINESS_INFO.supportEmail}`}
                className="font-semibold text-crimson-800 hover:underline"
              >
                {BUSINESS_INFO.supportEmail}
              </a>{" "}
              with your Order Number. Once shipped, orders cannot be cancelled.
            </li>
            <li>
              <strong className="text-obsidian">
                No General Returns Policy:
              </strong>{" "}
              All delivered orders are final sale—we do not offer general
              returns or change-of-mind exchanges once dispatched.
            </li>
            <li>
              <strong className="text-obsidian">
                Damaged / Defective / Wrong Item Claims:
              </strong>{" "}
              If an item arrives physically damaged in transit or differs from
              what you ordered, contact{" "}
              <a
                href={`mailto:${BUSINESS_INFO.supportEmail}`}
                className="font-semibold text-crimson-800 hover:underline"
              >
                {BUSINESS_INFO.supportEmail}
              </a>{" "}
              within <strong className="text-obsidian">24 hours</strong> of
              delivery with a continuous, unedited 360-degree parcel unboxing
              video. Verified claims receive a free replacement (or full refund
              if replacement stock is unavailable).
            </li>
            <li>
              <strong className="text-obsidian">
                Refund Processing Timeline:
              </strong>{" "}
              For approved pre-dispatch cancellations, unserviceable/failed
              deliveries, or verified unreplaceable damage claims, refunds are
              initiated to your{" "}
              <strong className="text-obsidian">
                original payment method (UPI / Card / NetBanking) within 5–7
                business days
              </strong>
              .
            </li>
          </ul>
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
