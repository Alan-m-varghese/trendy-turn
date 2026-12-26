"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Heart, Menu, Search, ShoppingBag, User } from "lucide-react";
import { TrendyTurnLogo } from "@/components/brand/TrendyTurnLogo";
import { Drawer } from "@/components/ui/Drawer";
import { useStore } from "@/context/StoreContext";
import { CATEGORIES } from "@/data/mockProducts";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { label: "Shop All", href: "/shop" },
  ...CATEGORIES.map((category) => ({
    label: category,
    href: `/shop?category=${encodeURIComponent(category)}`,
  })),
];

export function Header() {
  const pathname = usePathname();
  const {
    cartCount,
    wishlist,
    openCart,
    openSearch,
    openAccount,
  } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        openSearch();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [openSearch]);

  return (
    <>
      {/* Sticky Glassmorphic Header */}
      <header
        className={cn(
          "sticky top-0 z-40 w-full overflow-x-clip border-b transition-all duration-300",
          scrolled
            ? "border-sand-border bg-ivory/85 backdrop-blur-xl shadow-sm shadow-crimson-950/5"
            : "border-sand-border/60 bg-ivory/75 backdrop-blur-md"
        )}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:h-18 sm:gap-4 sm:px-6 lg:px-8">
          {/* Left: Mobile Menu + Brand */}
          <div className="flex min-w-0 shrink-0 items-center gap-1.5 sm:gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="flex h-8 w-8 items-center justify-center rounded-full text-obsidian transition hover:bg-alabaster sm:h-10 sm:w-10 lg:hidden cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>

            <Link
              href="/"
              className="group flex shrink-0 items-center focus-visible:outline-2 focus-visible:outline-crimson-800 rounded-lg"
            >
              <TrendyTurnLogo
                variant="obsidian"
                size="md"
                showSubtitle={false}
              />
            </Link>
          </div>

          {/* Center: Desktop Category Navigation */}
          <nav
            aria-label="Main navigation"
            className="hidden lg:flex lg:items-center lg:gap-6"
          >
            {NAV_LINKS.map((item) => {
              const isActive =
                item.href === "/shop"
                  ? pathname === "/shop"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={cn(
                    "relative whitespace-nowrap py-1 text-[13px] font-semibold tracking-[0.02em] transition-colors",
                    isActive
                      ? "text-crimson-800"
                      : "text-obsidian/80 hover:text-crimson-800"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right: Search, Profile, Wishlist, Cart */}
          <div className="flex shrink-0 items-center gap-0.5 sm:gap-2">
            <button
              type="button"
              onClick={openSearch}
              aria-label="Search catalog"
              className="flex h-8 w-8 items-center justify-center gap-2 rounded-full text-obsidian transition hover:bg-alabaster hover:text-crimson-800 sm:h-10 sm:w-auto sm:px-3 cursor-pointer"
            >
              <Search className="h-[17px] w-[17px] sm:h-[18px] sm:w-[18px]" />
              <span className="hidden text-xs font-medium tracking-[0.01em] text-plum-muted md:inline">
                Search
              </span>
            </button>

            <Link
              href="/account"
              aria-label="Account & Orders"
              className="flex h-8 w-8 items-center justify-center rounded-full text-obsidian transition hover:bg-alabaster hover:text-crimson-800 sm:h-10 sm:w-10"
            >
              <User className="h-[17px] w-[17px] sm:h-[18px] sm:w-[18px]" />
            </Link>

            <button
              type="button"
              onClick={openAccount}
              aria-label={`Wishlist (${wishlist.length} items)`}
              className="relative flex h-8 w-8 items-center justify-center rounded-full text-obsidian transition hover:bg-alabaster hover:text-crimson-800 sm:h-10 sm:w-10 cursor-pointer"
            >
              <Heart className="h-[17px] w-[17px] sm:h-[18px] sm:w-[18px]" />
              {wishlist.length > 0 && (
                <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-warm px-1 text-[9px] font-bold text-white sm:right-1 sm:top-1">
                  {wishlist.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={openCart}
              aria-label={`Shopping bag (${cartCount} items)`}
              className="relative ml-0.5 flex h-8 items-center gap-1.5 rounded-full bg-obsidian px-2.5 text-white transition hover:bg-crimson-800 sm:ml-0 sm:h-10 sm:gap-2 sm:px-3.5 cursor-pointer"
            >
              <ShoppingBag className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              <span className="text-xs font-semibold tracking-wider">
                {cartCount}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <Drawer
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        side="left"
        title="Trendy Turn"
        widthClass="max-w-xs"
      >
        <div className="flex flex-col gap-6">
          <div className="space-y-1">
            <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-plum-muted">
              Curated Categories
            </p>
            {NAV_LINKS.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between rounded-xl px-3 py-3 text-sm font-semibold uppercase tracking-[0.14em] text-obsidian transition hover:bg-alabaster hover:text-crimson-800"
              >
                <span>{item.label}</span>
                <ArrowRight className="h-3.5 w-3.5 text-plum-muted" />
              </Link>
            ))}
          </div>

          <div className="border-t border-sand-border pt-5 space-y-2">
            <Link
              href="/checkout"
              onClick={() => setMobileMenuOpen(false)}
              className="block rounded-xl px-3 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-plum-muted hover:bg-alabaster hover:text-obsidian"
            >
              Checkout
            </Link>
            <Link
              href="/refund-shipping-policy"
              onClick={() => setMobileMenuOpen(false)}
              className="block rounded-xl px-3 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-plum-muted hover:bg-alabaster hover:text-obsidian"
            >
              Shipping &amp; Dispatch Policy
            </Link>
          </div>
        </div>
      </Drawer>
    </>
  );
}
