"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { TrendyTurnLogo } from "@/components/brand/TrendyTurnLogo";
import { BUSINESS_INFO } from "@/lib/business";
import { CATEGORIES, COLLECTIONS } from "@/data/mockProducts";

export function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
  };

  return (
    <footer className="border-t border-crimson-900 bg-crimson-950 text-white">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Brand & Newsletter */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <TrendyTurnLogo variant="light" size="lg" />
            </div>

            <p className="max-w-md text-sm leading-relaxed text-white/75">
              Your curated online shoppy from{" "}
              <a
                href="https://www.instagram.com/trendy_turn_ig/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-white underline decoration-white/50 underline-offset-4 hover:decoration-white"
              >
                @trendy_turn_ig
              </a>
              —bringing viral daily-life utility finds, car &amp; home care
              gadgets, watches, and hair accessories across India.
            </p>

            {/* Newsletter */}
            <div className="pt-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/90">
                Stay Updated
              </p>
              <p className="mt-1 text-xs text-white/65">
                Get updates on new daily finds, restocks, and special offers.
              </p>

              {subscribed ? (
                <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-medium text-white">
                  <CheckCircle2 className="h-4 w-4 text-amber-300" />
                  Welcome to Trendy Turn. Your 15% code is{" "}
                  <strong className="tracking-wider">TRENDY15</strong>.
                </div>
              ) : (
                <form
                  onSubmit={handleSubscribe}
                  className="mt-3.5 flex max-w-md items-center rounded-full border border-white/25 bg-white/10 p-1.5 backdrop-blur-sm focus-within:border-white/60"
                >
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email address"
                    aria-label="Email address for newsletter"
                    className="w-full bg-transparent px-4 text-xs text-white placeholder:text-white/55 focus:outline-none sm:text-sm"
                  />
                  <button
                    type="submit"
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-crimson-950 transition hover:bg-amber-soft cursor-pointer"
                  >
                    Subscribe <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Navigation Columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/60">
                Catalog
              </h3>
              <ul className="mt-4 space-y-3 text-sm">
                <li>
                  <Link
                    href="/shop"
                    className="text-white/85 transition hover:text-white"
                  >
                    All Pieces
                  </Link>
                </li>
                {CATEGORIES.map((category) => (
                  <li key={category}>
                    <Link
                      href={`/shop?category=${encodeURIComponent(category)}`}
                      className="text-white/85 transition hover:text-white"
                    >
                      {category}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/60">
                Collections
              </h3>
              <ul className="mt-4 space-y-3 text-sm">
                {COLLECTIONS.map((col) => (
                  <li key={col.slug}>
                    <Link
                      href={col.href}
                      className="text-white/85 transition hover:text-white"
                    >
                      {col.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/60">
                Policies &amp; Support
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <Link
                    href="/about"
                    className="text-white/85 transition hover:text-white"
                  >
                    About Us
                  </Link>
                </li>
                <li>
                  <Link
                    href="/contact"
                    className="text-white/85 transition hover:text-white"
                  >
                    Contact Us
                  </Link>
                </li>
                <li>
                  <Link
                    href="/privacy-policy"
                    className="text-white/85 transition hover:text-white"
                  >
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link
                    href="/terms"
                    className="text-white/85 transition hover:text-white"
                  >
                    Terms &amp; Conditions
                  </Link>
                </li>
                <li>
                  <Link
                    href="/refund-shipping-policy#shipping"
                    className="text-white/85 transition hover:text-white"
                  >
                    Shipping Policy
                  </Link>
                </li>
                <li>
                  <Link
                    href="/refund-shipping-policy#refund"
                    className="text-white/85 transition hover:text-white"
                  >
                    Cancellation &amp; Refund Policy
                  </Link>
                </li>
                <li>
                  <a
                    href={BUSINESS_INFO.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-white/85 transition hover:text-white"
                  >
                    Instagram ({BUSINESS_INFO.instagramHandle})
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-white/15 pt-8 text-xs text-white/60 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {BUSINESS_INFO.tradeName}. Support:{" "}
            <a
              href={`mailto:${BUSINESS_INFO.supportEmail}`}
              className="underline decoration-white/35 hover:text-white"
            >
              {BUSINESS_INFO.supportEmail}
            </a>
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/contact" className="transition hover:text-white">
              Contact Us
            </Link>
            <Link
              href="/privacy-policy"
              className="transition hover:text-white"
            >
              Privacy Policy
            </Link>
            <Link href="/terms" className="transition hover:text-white">
              Terms &amp; Conditions
            </Link>
            <Link
              href="/refund-shipping-policy"
              className="transition hover:text-white"
            >
              Refund &amp; Shipping
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
