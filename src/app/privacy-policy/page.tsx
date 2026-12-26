import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BUSINESS_INFO } from "@/lib/business";

export const metadata: Metadata = {
  title: "Privacy Policy | TRENDY TURN — Online Shoppy",
  description:
    "How Trendy Turn collects, processes, and protects personal and payment data in India.",
};

export default function PrivacyPolicyPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:py-20">
      <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-crimson-800">
        Legal Documentation
      </p>
      <h1 className="mt-2 font-serif text-4xl font-semibold text-obsidian">
        Privacy Policy
      </h1>
      <p className="mt-2 text-xs text-plum-muted">
        Last updated: December 2026 · {BUSINESS_INFO.tradeName}
      </p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-plum-muted">
        <section>
          <h2 className="font-serif text-xl font-semibold text-obsidian">
            1. Information We Collect
          </h2>
          <p className="mt-2">
            When you browse Trendy Turn, create an optional customer account, or
            place an order, we collect only the information needed to process and
            deliver your order: your full name, email address, mobile number,
            shipping address, PIN code, and order details.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-xl font-semibold text-obsidian">
            2. Payment Security &amp; Razorpay Processing
          </h2>
          <p className="mt-2">
            All online payments are processed securely by{" "}
            <strong className="text-obsidian">Razorpay</strong> over 256-bit TLS
            encrypted connections in compliance with PCI-DSS standards. Trendy
            Turn does not store your credit/debit card numbers, CVV, NetBanking
            credentials, or UPI PINs on our servers.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-xl font-semibold text-obsidian">
            3. Use &amp; Sharing of Information
          </h2>
          <p className="mt-2">
            We use your details solely to verify payments, dispatch shipments
            through courier partners, send transactional order and tracking
            updates, and respond to customer support requests. We do not sell,
            rent, or trade your personal information to third-party marketers.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-xl font-semibold text-obsidian">
            4. Cookies &amp; Local Storage
          </h2>
          <p className="mt-2">
            We use essential session cookies for account authentication and
            local browser storage to retain your shopping bag and wishlist items
            across visits.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-xl font-semibold text-obsidian">
            5. Contact &amp; Data Requests
          </h2>
          <p className="mt-2">
            You may request access to, correction of, or deletion of your
            personal records by writing to{" "}
            <a
              href={`mailto:${BUSINESS_INFO.supportEmail}`}
              className="font-semibold text-crimson-800 hover:underline"
            >
              {BUSINESS_INFO.supportEmail}
            </a>
            .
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
