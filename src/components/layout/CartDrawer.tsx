"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { Drawer } from "@/components/ui/Drawer";
import { Button } from "@/components/ui/Button";
import { useStore } from "@/context/StoreContext";
import { FREE_SHIPPING_THRESHOLD, formatCurrency } from "@/lib/utils";

export function CartDrawer() {
  const {
    cart,
    isCartOpen,
    closeCart,
    cartCount,
    subtotal,
    discountAmount,
    shippingCost,
    total,
    freeShippingRemaining,
    freeShippingProgress,
    appliedPromo,
    promoError,
    updateQuantity,
    removeFromCart,
    applyPromoCode,
    removePromoCode,
  } = useStore();

  const [promoInput, setPromoInput] = useState("");

  const handlePromoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await applyPromoCode(promoInput);
    if (ok) {
      setPromoInput("");
    }
  };

  return (
    <Drawer
      isOpen={isCartOpen}
      onClose={closeCart}
      title="Your Shopping Bag"
      subtitle={`${cartCount} ${cartCount === 1 ? "piece" : "pieces"} selected`}
      footer={
        cart.length > 0 ? (
          <div className="space-y-4">
            {/* Promo Code Input */}
            {appliedPromo ? (
              <div className="flex items-center justify-between rounded-xl border border-crimson-800/30 bg-crimson-50 px-3.5 py-2.5 text-xs">
                <div className="flex items-center gap-2 text-crimson-900">
                  <Tag className="h-3.5 w-3.5 text-crimson-800" />
                  <span className="font-semibold">{appliedPromo.code}</span>
                  <span className="text-plum-muted">({appliedPromo.label})</span>
                </div>
                <button
                  type="button"
                  onClick={removePromoCode}
                  aria-label="Remove promo code"
                  className="text-plum-muted hover:text-crimson-800 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <form onSubmit={handlePromoSubmit} className="space-y-1.5">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Promo code (e.g. TRENDY15)"
                    className="flex-1 rounded-full border border-sand-border bg-ivory px-4 py-2 text-xs text-obsidian placeholder:text-plum-muted focus:border-crimson-800 focus:outline-none"
                  />
                  <Button type="submit" size="sm" variant="outline">
                    Apply
                  </Button>
                </div>
                {promoError && (
                  <p className="px-2 text-[11px] text-crimson-700">
                    {promoError}
                  </p>
                )}
              </form>
            )}

            {/* Totals Breakdown */}
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-plum-muted">
                <span>Subtotal</span>
                <span className="font-medium text-obsidian">
                  {formatCurrency(subtotal)}
                </span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-crimson-800">
                  <span>Privilege Discount</span>
                  <span>-{formatCurrency(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-plum-muted">
                <span>Courier Shipping</span>
                <span className="font-medium text-obsidian">
                  {shippingCost === 0
                    ? "Complimentary"
                    : formatCurrency(shippingCost)}
                </span>
              </div>
              <div className="flex justify-between border-t border-sand-border pt-2.5 text-sm font-semibold text-obsidian">
                <span>Estimated Total</span>
                <span>{formatCurrency(total)}</span>
              </div>
            </div>

            <Link href="/checkout" onClick={closeCart} className="block">
              <Button variant="crimson" size="lg" fullWidth>
                Proceed to Checkout <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        ) : undefined
      }
    >
      {/* Free Shipping Progress Bar */}
      <div className="mb-6 rounded-2xl border border-sand-border bg-alabaster/70 p-4">
        <div className="flex items-center gap-2 text-xs font-medium text-obsidian">
          <Truck className="h-4 w-4 text-crimson-800 shrink-0" />
          {freeShippingRemaining === 0 && cart.length > 0 ? (
            <span>
              You&apos;ve unlocked{" "}
              <strong className="text-crimson-800">
                Complimentary Express Shipping
              </strong>
              .
            </span>
          ) : (
            <span>
              Add{" "}
              <strong className="text-crimson-800">
                {formatCurrency(
                  cart.length === 0
                    ? FREE_SHIPPING_THRESHOLD
                    : freeShippingRemaining
                )}
              </strong>{" "}
              for complimentary express delivery.
            </span>
          )}
        </div>
        <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-sand-border">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${freeShippingProgress}%` }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="h-full rounded-full bg-crimson-800"
          />
        </div>
      </div>

      {/* Cart Items */}
      {cart.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-14 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-alabaster text-crimson-800">
            <ShoppingBag className="h-7 w-7" />
          </div>
          <h3 className="mt-4 font-serif text-xl font-semibold text-obsidian">
            Your bag is awaiting its first piece
          </h3>
          <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-plum-muted">
            Explore our viral daily-life essentials, foam sprayers, watches,
            flower claw clips, and curated gift hampers.
          </p>
          <div className="mt-6">
            <Link href="/shop" onClick={closeCart}>
              <Button variant="crimson">Explore Catalog</Button>
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {cart.map((item) => (
            <div
              key={item.key}
              className="flex gap-4 rounded-2xl border border-sand-border/80 bg-ivory p-3"
            >
              <Link
                href={`/product/${item.slug}`}
                onClick={closeCart}
                className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-alabaster"
              >
                <Image
                  src={item.image}
                  alt={item.name}
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              </Link>

              <div className="flex min-w-0 flex-1 flex-col justify-between">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <Link
                      href={`/product/${item.slug}`}
                      onClick={closeCart}
                      className="block truncate font-serif text-base font-semibold text-obsidian hover:text-crimson-800"
                    >
                      {item.name}
                    </Link>
                    <div className="mt-1 flex items-center gap-2 text-[11px] text-plum-muted">
                      <span
                        className="h-2.5 w-2.5 rounded-full border border-obsidian/20"
                        style={{ backgroundColor: item.colorHex }}
                      />
                      <span>{item.color}</span>
                      <span>·</span>
                      <span>{item.size}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFromCart(item.key)}
                    aria-label={`Remove ${item.name}`}
                    className="rounded-full p-1 text-plum-muted transition hover:bg-alabaster hover:text-crimson-800 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="mt-3 flex items-center justify-between">
                  <div className="inline-flex items-center rounded-full border border-sand-border bg-alabaster/70">
                    <button
                      type="button"
                      onClick={() =>
                        updateQuantity(item.key, item.quantity - 1)
                      }
                      aria-label="Decrease quantity"
                      className="flex h-7 w-7 items-center justify-center text-obsidian hover:text-crimson-800 cursor-pointer"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="min-w-6 text-center text-xs font-semibold text-obsidian">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateQuantity(item.key, item.quantity + 1)
                      }
                      aria-label="Increase quantity"
                      className="flex h-7 w-7 items-center justify-center text-obsidian hover:text-crimson-800 cursor-pointer"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>

                  <span className="text-sm font-semibold text-obsidian">
                    {formatCurrency(item.price * item.quantity)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </Drawer>
  );
}
