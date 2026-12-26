import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Clock, Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import { BUSINESS_INFO } from "@/lib/business";

export const metadata: Metadata = {
  title: "Contact Us | TRENDY TURN — Online Shoppy",
  description:
    "Reach Trendy Turn customer support for order inquiries, pre-dispatch cancellations, and transit-damage replacements across India.",
};

export default function ContactPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:py-20">
      <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-crimson-800">
        Customer Support
      </p>
      <h1 className="mt-2 font-serif text-4xl font-semibold text-obsidian">
        Contact Us
      </h1>
      <p className="mt-2 text-xs text-plum-muted">
        {BUSINESS_INFO.tradeName} · Official Customer Care &amp; Grievance Desk
      </p>

      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-sand-border bg-alabaster/50 p-5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-crimson-800">
            <Mail className="h-4 w-4" /> Support Email
          </div>
          <p className="mt-2 text-sm font-semibold text-obsidian break-all">
            <a
              href={`mailto:${BUSINESS_INFO.supportEmail}`}
              className="hover:text-crimson-800 hover:underline"
            >
              {BUSINESS_INFO.supportEmail}
            </a>
          </p>
          <p className="mt-1 text-xs text-plum-muted">
            Responses within 24 business hours.
          </p>
        </div>

        <div className="rounded-xl border border-sand-border bg-alabaster/50 p-5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-crimson-800">
            <Clock className="h-4 w-4" /> Operating Hours
          </div>
          <p className="mt-2 text-sm font-semibold text-obsidian">
            {BUSINESS_INFO.supportHours}
          </p>
          <p className="mt-1 text-xs text-plum-muted">
            Closed on Sundays &amp; public holidays.
          </p>
        </div>

        {BUSINESS_INFO.supportPhone && (
          <div className="rounded-xl border border-sand-border bg-alabaster/50 p-5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-crimson-800">
              <Phone className="h-4 w-4" /> Phone / WhatsApp Support
            </div>
            <p className="mt-2 text-sm font-semibold text-obsidian">
              <a
                href={`tel:${BUSINESS_INFO.supportPhone}`}
                className="hover:text-crimson-800 hover:underline"
              >
                {BUSINESS_INFO.supportPhone}
              </a>
            </p>
          </div>
        )}

        {BUSINESS_INFO.operatingAddress && (
          <div className="rounded-xl border border-sand-border bg-alabaster/50 p-5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-crimson-800">
              <MapPin className="h-4 w-4" /> Registered Address
            </div>
            <p className="mt-2 text-sm leading-relaxed text-obsidian">
              {BUSINESS_INFO.operatingAddress}
            </p>
          </div>
        )}
      </div>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-plum-muted">
        <section>
          <h2 className="font-serif text-xl font-semibold text-obsidian">
            Order &amp; Delivery Support
          </h2>
          <p className="mt-2">
            When contacting us regarding an existing order, pre-dispatch
            cancellation, or courier tracking, please include your{" "}
            <strong className="text-obsidian">Order Number</strong> (e.g.,{" "}
            <code>TT-IN-XXXXXX</code>) and the email or phone number used at
            checkout.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-xl font-semibold text-obsidian">
            Transit Damage Claims
          </h2>
          <p className="mt-2">
            If your parcel arrives damaged in transit, email{" "}
            <a
              href={`mailto:${BUSINESS_INFO.supportEmail}`}
              className="font-semibold text-crimson-800 hover:underline"
            >
              {BUSINESS_INFO.supportEmail}
            </a>{" "}
            within 24 hours of delivery along with your Order Number and an
            unedited 360-degree unboxing video clearly showing the shipping label
            and product issue.
          </p>
        </section>

        <section className="rounded-xl border border-sand-border bg-white p-5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-obsidian">
            <ShieldCheck className="h-4 w-4 text-crimson-800" /> Merchant
            Details
          </div>
          <p className="mt-2 text-xs text-plum-muted">
            <strong className="text-obsidian">Merchant Name:</strong>{" "}
            {BUSINESS_INFO.tradeName}
            <br />
            <strong className="text-obsidian">Storefront:</strong> Online retail
            store serving customers across {BUSINESS_INFO.country}
            <br />
            <strong className="text-obsidian">Instagram:</strong>{" "}
            <a
              href={BUSINESS_INFO.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-crimson-800 hover:underline"
            >
              {BUSINESS_INFO.instagramHandle}
            </a>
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
