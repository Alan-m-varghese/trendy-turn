"use client";

import React, { useState } from "react";
import { Check, Plus, Save, Tag, Trash2 } from "lucide-react";
import { useAdmin } from "@/context/AdminContext";
import { CouponDiscountType } from "@/types/admin";
import { cn, formatCurrency } from "@/lib/utils";

const HERO_IMAGE_OPTIONS = [
  { label: "Daily Finds Flatlay", src: "/images/hero-daily-finds.jpg" },
  { label: "Gift Hampers Showcase", src: "/images/prod-gift-hamper.jpg" },
  { label: "48V Washer Kit", src: "/images/prod-washer-kit.jpg" },
  { label: "Inflatable Sofa", src: "/images/prod-inflatable-sofa.jpg" },
];

export default function AdminMarketingPage() {
  const {
    coupons,
    heroBanner,
    addCoupon,
    toggleCouponActive,
    deleteCoupon,
    updateHeroBanner,
  } = useAdmin();

  // Coupon Form
  const [code, setCode] = useState("");
  const [discountType, setDiscountType] =
    useState<CouponDiscountType>("percentage");
  const [discountValue, setDiscountValue] = useState("15");
  const [minOrderValue, setMinOrderValue] = useState("499");
  const [expiryDate, setExpiryDate] = useState("2027-03-31");
  const [couponActive, setCouponActive] = useState(true);

  // Hero Banner Editor
  const [headline, setHeadline] = useState(heroBanner.headline);
  const [accentHeadline, setAccentHeadline] = useState(
    heroBanner.accentHeadline
  );
  const [subheadline, setSubheadline] = useState(heroBanner.subheadline);
  const [primaryCtaLabel, setPrimaryCtaLabel] = useState(
    heroBanner.primaryCtaLabel
  );
  const [primaryCtaHref, setPrimaryCtaHref] = useState(
    heroBanner.primaryCtaHref
  );
  const [secondaryCtaLabel, setSecondaryCtaLabel] = useState(
    heroBanner.secondaryCtaLabel
  );
  const [secondaryCtaHref, setSecondaryCtaHref] = useState(
    heroBanner.secondaryCtaHref
  );
  const [backgroundImage, setBackgroundImage] = useState(
    heroBanner.backgroundImage
  );
  const [bannerSaved, setBannerSaved] = useState(false);
  const [marketingError, setMarketingError] = useState<string | null>(null);

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    setMarketingError(null);
    try {
      await addCoupon({
        code: code.trim().toUpperCase(),
        discountType,
        discountValue: Math.max(1, Number(discountValue) || 10),
        minOrderValue: Math.max(0, Number(minOrderValue) || 0),
        expiryDate: expiryDate || "2027-03-31",
        active: couponActive,
      });
      setCode("");
    } catch (err) {
      setMarketingError(
        err instanceof Error ? err.message : "Failed to create coupon"
      );
    }
  };

  const handleSaveBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    setMarketingError(null);
    try {
      await updateHeroBanner({
        headline,
        accentHeadline,
        subheadline,
        primaryCtaLabel,
        primaryCtaHref,
        secondaryCtaLabel,
        secondaryCtaHref,
        backgroundImage,
      });
      setBannerSaved(true);
      setTimeout(() => setBannerSaved(false), 2200);
    } catch (err) {
      setMarketingError(
        err instanceof Error ? err.message : "Failed to save hero banner"
      );
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8 pb-12">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-obsidian sm:text-2xl">
          Coupons &amp; Hero Banner
        </h1>
        <p className="mt-0.5 text-xs text-slate-500">
          Create store discount codes and customize the homepage main hero
          banner.
        </p>
      </div>

      {marketingError && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800">
          {marketingError}
        </div>
      )}

      {/* 1. Coupon Creator & Table */}
      <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <Tag className="h-4 w-4 text-crimson-800" />
          <h2 className="text-sm font-bold text-obsidian">
            Promo Coupon Manager
          </h2>
        </div>

        {/* Create Coupon Row */}
        <form
          onSubmit={handleCreateCoupon}
          className="grid grid-cols-1 gap-3 rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 sm:grid-cols-2 lg:grid-cols-6 lg:items-end"
        >
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-600">
              Coupon Code *
            </label>
            <input
              type="text"
              required
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="DIWALI20"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-mono text-xs font-semibold uppercase text-obsidian focus:border-crimson-800 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-600">
              Discount Type
            </label>
            <select
              value={discountType}
              onChange={(e) =>
                setDiscountType(e.target.value as CouponDiscountType)
              }
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-obsidian focus:border-crimson-800 focus:outline-none"
            >
              <option value="percentage">Percentage (%)</option>
              <option value="flat">Flat Amount (₹)</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-600">
              {discountType === "percentage"
                ? "Discount (%)"
                : "Discount (₹)"}
            </label>
            <input
              type="number"
              required
              min={1}
              value={discountValue}
              onChange={(e) => setDiscountValue(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-obsidian focus:border-crimson-800 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-600">
              Min Order (₹)
            </label>
            <input
              type="number"
              required
              min={0}
              value={minOrderValue}
              onChange={(e) => setMinOrderValue(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-obsidian focus:border-crimson-800 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-600">
              Expiry Date
            </label>
            <input
              type="date"
              required
              value={expiryDate}
              onChange={(e) => setExpiryDate(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-obsidian focus:border-crimson-800 focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-between gap-2">
            <label className="flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={couponActive}
                onChange={(e) => setCouponActive(e.target.checked)}
                className="h-4 w-4 accent-crimson-800 cursor-pointer"
              />
              Active
            </label>
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-lg bg-crimson-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-crimson-900 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" /> Create
            </button>
          </div>
        </form>

        {/* Coupons Table */}
        <div className="overflow-x-auto rounded-lg border border-slate-200">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-2.5">Code</th>
                <th className="px-4 py-2.5">Type</th>
                <th className="px-4 py-2.5">Discount</th>
                <th className="px-4 py-2.5">Min Order</th>
                <th className="px-4 py-2.5">Expiry Date</th>
                <th className="px-4 py-2.5">Redemptions</th>
                <th className="px-4 py-2.5">Active</th>
                <th className="px-4 py-2.5 text-right">Delete</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {coupons.map((coupon) => (
                <tr key={coupon.id} className="hover:bg-slate-50/60">
                  <td className="px-4 py-3 font-mono font-bold text-crimson-800 whitespace-nowrap">
                    {coupon.code}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-slate-600">
                    {coupon.discountType === "percentage"
                      ? "Percentage (%)"
                      : "Flat (₹)"}
                  </td>
                  <td className="px-4 py-3 font-semibold text-obsidian whitespace-nowrap">
                    {coupon.discountType === "percentage"
                      ? `${coupon.discountValue}% OFF`
                      : `${formatCurrency(coupon.discountValue)} OFF`}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-slate-700">
                    {formatCurrency(coupon.minOrderValue)}
                  </td>
                  <td className="px-4 py-3 font-mono text-[11px] text-slate-600 whitespace-nowrap">
                    {coupon.expiryDate}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-slate-600">
                    {coupon.usageCount} uses
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={coupon.active}
                      aria-label={`Toggle coupon ${coupon.code}`}
                      onClick={() => toggleCouponActive(coupon.id)}
                      className={cn(
                        "relative inline-flex h-5 w-9 items-center rounded-full transition-colors cursor-pointer",
                        coupon.active ? "bg-crimson-800" : "bg-slate-300"
                      )}
                    >
                      <span
                        className={cn(
                          "inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform",
                          coupon.active ? "translate-x-4.5" : "translate-x-1"
                        )}
                      />
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => deleteCoupon(coupon.id)}
                      aria-label={`Delete coupon ${coupon.code}`}
                      className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 2. Homepage Hero Banner Editor */}
      <section
        id="hero-editor"
        className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-sm font-bold text-obsidian">
              Homepage Hero Banner Editor
            </h2>
            <p className="text-[11px] text-slate-500">
              Configure the full-width banner headline, overlay copy, CTAs, and
              background image (last updated {heroBanner.updatedAt}).
            </p>
          </div>
          {bannerSaved && (
            <span className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
              <Check className="h-3.5 w-3.5" /> Banner Saved
            </span>
          )}
        </div>

        <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Editor Controls */}
          <form
            onSubmit={handleSaveBanner}
            className="space-y-4 lg:col-span-6"
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Headline Line 1
                </label>
                <input
                  type="text"
                  required
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-obsidian focus:border-crimson-800 focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Accent Line 2
                </label>
                <input
                  type="text"
                  value={accentHeadline}
                  onChange={(e) => setAccentHeadline(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-obsidian focus:border-crimson-800 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Subheadline Copy
              </label>
              <textarea
                rows={3}
                value={subheadline}
                onChange={(e) => setSubheadline(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs leading-relaxed text-obsidian focus:border-crimson-800 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Primary CTA Label
                </label>
                <input
                  type="text"
                  value={primaryCtaLabel}
                  onChange={(e) => setPrimaryCtaLabel(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-obsidian focus:border-crimson-800 focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Primary CTA URL
                </label>
                <input
                  type="text"
                  value={primaryCtaHref}
                  onChange={(e) => setPrimaryCtaHref(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-obsidian focus:border-crimson-800 focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Secondary CTA Label
                </label>
                <input
                  type="text"
                  value={secondaryCtaLabel}
                  onChange={(e) => setSecondaryCtaLabel(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-obsidian focus:border-crimson-800 focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Secondary CTA URL
                </label>
                <input
                  type="text"
                  value={secondaryCtaHref}
                  onChange={(e) => setSecondaryCtaHref(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-obsidian focus:border-crimson-800 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Banner Background Image
              </label>
              <select
                value={backgroundImage}
                onChange={(e) => setBackgroundImage(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-obsidian focus:border-crimson-800 focus:bg-white focus:outline-none"
              >
                {HERO_IMAGE_OPTIONS.map((opt) => (
                  <option key={opt.src} value={opt.src}>
                    {opt.label} ({opt.src})
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-crimson-800 px-4 py-2 text-xs font-semibold text-white transition hover:bg-crimson-900 cursor-pointer"
            >
              <Save className="h-3.5 w-3.5" /> Save Hero Banner
            </button>
          </form>

          {/* Live Left-Overlay Preview */}
          <div className="lg:col-span-6">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Live Desktop Left-Overlay Preview
            </p>
            <div className="relative flex min-h-72 w-full items-center overflow-hidden rounded-xl border border-slate-200 bg-crimson-950 p-6">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={backgroundImage}
                alt="Hero banner preview"
                className="absolute inset-0 h-full w-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-obsidian/90 via-obsidian/65 to-transparent" />

              <div className="relative z-10 max-w-sm space-y-3 text-white">
                <h3 className="font-serif text-2xl font-semibold leading-tight">
                  {headline}{" "}
                  <span className="text-amber-soft">{accentHeadline}</span>
                </h3>
                <p className="line-clamp-3 text-xs leading-relaxed text-white/85">
                  {subheadline}
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <span className="rounded-full bg-crimson-800 px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-white">
                    {primaryCtaLabel}
                  </span>
                  {secondaryCtaLabel && (
                    <span className="rounded-full border border-white/50 px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-white">
                      {secondaryCtaLabel}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
