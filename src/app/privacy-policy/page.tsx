import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "Privacy Policy | TRENDY TURN — Online Shoppy",
  description:
    "How Trendy Turn collects, protects, and respects your personal data.",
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
        Last updated: December 2026 · Trendy Turn (Online Shoppy)
      </p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-plum-muted">
        <section>
          <h2 className="font-serif text-xl font-semibold text-obsidian">
            1. Information We Collect
          </h2>
          <p className="mt-2">
            When you browse Trendy Turn, curate your wishlist, or submit an
            order inquiry, we collect only the details necessary to fulfill your
            experience—such as your name, email address, shipping destination,
            and local browser bag preferences.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-xl font-semibold text-obsidian">
            2. Local Storage &amp; Essential Cookies
          </h2>
          <p className="mt-2">
            We store your shopping bag, wishlist selections, and applied
            privilege codes locally in your browser so your curation persists
            seamlessly across visits without tracking you across external
            networks.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-xl font-semibold text-obsidian">
            3. Data Security &amp; Client Rights
          </h2>
          <p className="mt-2">
            All checkout communications are protected with 256-bit TLS
            encryption. You may request export or deletion of any client
            concierge record at any time.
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
