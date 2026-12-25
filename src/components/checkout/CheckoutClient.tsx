"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import Script from "next/script";
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Lock,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Tag,
  Truck,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useStore } from "@/context/StoreContext";
import { cn, formatCurrency } from "@/lib/utils";

const INDIAN_STATES = [
  "Maharashtra",
  "Delhi NCR",
  "Karnataka",
  "Tamil Nadu",
  "Telangana",
  "Kerala",
  "Gujarat",
  "West Bengal",
  "Rajasthan",
  "Uttar Pradesh",
  "Punjab",
  "Goa",
];

interface RazorpaySuccessResponse {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

interface RazorpayFailureResponse {
  error?: {
    description?: string;
    reason?: string;
  };
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
  theme?: {
    color?: string;
  };
  handler: (response: RazorpaySuccessResponse) => void;
  modal?: {
    ondismiss?: () => void;
  };
}

interface RazorpayInstance {
  open: () => void;
  on: (
    event: "payment.failed",
    handler: (resp: RazorpayFailureResponse) => void
  ) => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => RazorpayInstance;
  }
}

export function CheckoutClient() {
  const {
    cart,
    subtotal,
    discountAmount,
    shippingCost,
    appliedPromo,
    promoError,
    applyPromoCode,
    removePromoCode,
    clearCart,
  } = useStore();

  const [promoInput, setPromoInput] = useState("");
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [verifyingPayment, setVerifyingPayment] = useState(false);
  const [orderError, setOrderError] = useState<string | null>(null);
  const [razorpayLoaded, setRazorpayLoaded] = useState(false);
  const [deliveryMethod, setDeliveryMethod] = useState<"standard" | "priority">(
    "standard"
  );
  const [orderPlaced, setOrderPlaced] = useState<{
    orderNumber: string;
    paymentId: string;
    email: string;
    totalPaid: number;
    demoMode?: boolean;
  } | null>(null);

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    apartment: "",
    city: "",
    state: "Maharashtra",
    postalCode: "",
    country: "India",
  });

  const priorityUpgradeCost = deliveryMethod === "priority" ? 149 : 0;
  const finalShipping =
    cart.length === 0 ? 0 : shippingCost + priorityUpgradeCost;
  const finalTotal = Math.max(0, subtotal - discountAmount + finalShipping);

  const handlePromo = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await applyPromoCode(promoInput);
    if (ok) {
      setPromoInput("");
    }
  };

  const verifyPaymentOnServer = async (payload: {
    orderId: string;
    orderNumber: string;
    totalInr: number;
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
    demoMode?: boolean;
  }) => {
    setVerifyingPayment(true);
    setOrderError(null);
    try {
      const res = await fetch("/api/checkout/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: payload.orderId,
          razorpay_order_id: payload.razorpay_order_id,
          razorpay_payment_id: payload.razorpay_payment_id,
          razorpay_signature: payload.razorpay_signature,
        }),
      });
      const data = (await res.json()) as {
        verified?: boolean;
        orderNumber?: string;
        totalAmount?: number;
        paymentId?: string;
        error?: string;
      };

      if (!res.ok || !data.verified) {
        setOrderError(
          data.error ?? "Payment signature verification failed. Contact support."
        );
        return;
      }

      clearCart();
      setOrderPlaced({
        orderNumber: data.orderNumber ?? payload.orderNumber,
        paymentId: data.paymentId ?? payload.razorpay_payment_id,
        email: form.email || "guest@trendyturn.in",
        totalPaid: data.totalAmount ?? payload.totalInr,
        demoMode: payload.demoMode,
      });
    } catch {
      setOrderError("Network error while verifying your payment.");
    } finally {
      setVerifyingPayment(false);
    }
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    setSubmittingOrder(true);
    setOrderError(null);

    try {
      const res = await fetch("/api/checkout/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerEmail: form.email.trim(),
          shippingAddress: {
            fullName: form.fullName,
            phone: form.phone,
            address: form.address,
            apartment: form.apartment,
            city: form.city,
            state: form.state,
            postalCode: form.postalCode,
            country: form.country,
          },
          deliveryMethod,
          couponCode: appliedPromo?.code ?? null,
          items: cart.map((item) => ({
            productId: item.productId,
            variantId: item.variantId,
            slug: item.slug,
            color: item.color,
            size: item.size,
            quantity: item.quantity,
          })),
        }),
      });

      const data = (await res.json()) as {
        mode?: "razorpay" | "demo";
        orderId?: string;
        orderNumber?: string;
        razorpayOrderId?: string;
        amountPaise?: number;
        currency?: string;
        totalInr?: number;
        keyId?: string | null;
        error?: string;
      };

      if (!res.ok || !data.orderId || !data.razorpayOrderId) {
        setOrderError(data.error ?? "Could not create checkout order.");
        setSubmittingOrder(false);
        return;
      }

      // Demo fallback if Razorpay API keys are not yet configured in .env.local
      if (data.mode === "demo" || !data.keyId) {
        await verifyPaymentOnServer({
          orderId: data.orderId,
          orderNumber: data.orderNumber ?? "TT-IN-DEMO",
          totalInr: data.totalInr ?? finalTotal,
          razorpay_order_id: data.razorpayOrderId,
          razorpay_payment_id: `pay_demo_${Date.now()}`,
          razorpay_signature: "demo_signature",
          demoMode: true,
        });
        setSubmittingOrder(false);
        return;
      }

      if (!window.Razorpay) {
        setOrderError(
          "Razorpay Checkout script is still loading. Please try again."
        );
        setSubmittingOrder(false);
        return;
      }

      const rzp = new window.Razorpay({
        key: data.keyId,
        amount: data.amountPaise ?? Math.round(finalTotal * 100),
        currency: data.currency ?? "INR",
        name: "TRENDY TURN",
        description: `Prepaid Order ${data.orderNumber ?? ""}`,
        order_id: data.razorpayOrderId,
        prefill: {
          name: form.fullName,
          email: form.email,
          contact: form.phone,
        },
        theme: {
          color: "#7A0D09",
        },
        handler: (response) => {
          void verifyPaymentOnServer({
            orderId: data.orderId!,
            orderNumber: data.orderNumber ?? "",
            totalInr: data.totalInr ?? finalTotal,
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
          });
        },
        modal: {
          ondismiss: () => {
            setSubmittingOrder(false);
            setOrderError(
              "Payment window closed before completion. Your bag items are saved."
            );
          },
        },
      });

      rzp.on("payment.failed", (failure) => {
        setSubmittingOrder(false);
        setOrderError(
          failure.error?.description ??
            "Payment failed. Please retry with UPI or another card."
        );
      });

      setSubmittingOrder(false);
      rzp.open();
    } catch {
      setOrderError("Network error initializing Razorpay checkout.");
      setSubmittingOrder(false);
    }
  };

  if (orderPlaced) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
        <div className="rounded-xl border border-sand-border bg-alabaster/60 p-10">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-crimson-800 text-white">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.22em] text-crimson-800">
            Payment Verified · {orderPlaced.orderNumber}
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-obsidian sm:text-4xl">
            Thank You For Your Order
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-plum-muted">
            Paid {formatCurrency(orderPlaced.totalPaid)} (incl. GST) · Payment
            ID{" "}
            <strong className="font-mono text-obsidian">
              {orderPlaced.paymentId}
            </strong>
            . A confirmation email has been queued for{" "}
            <strong className="text-obsidian">{orderPlaced.email}</strong>.
          </p>
          {orderPlaced.demoMode && (
            <p className="mx-auto mt-3 max-w-md rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] text-amber-800">
              Completed in Demo Mode (add Razorpay keys to <code>.env.local</code>{" "}
              to launch live Razorpay Checkout).
            </p>
          )}
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/shop">
              <Button variant="crimson" size="lg">
                Continue Shopping
              </Button>
            </Link>
            <Link href="/account">
              <Button variant="outline" size="lg">
                View My Orders
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center sm:px-6">
        <div className="rounded-xl border border-dashed border-sand-border bg-alabaster/45 p-12">
          <ShoppingBag className="mx-auto h-10 w-10 text-crimson-800" />
          <h1 className="mt-4 font-serif text-3xl font-semibold text-obsidian">
            Your Checkout Bag is Empty
          </h1>
          <p className="mt-2 text-sm text-plum-muted">
            Add daily-life essentials or home utility finds before proceeding to
            checkout.
          </p>
          <div className="mt-7">
            <Link href="/shop">
              <Button variant="crimson" size="lg">
                Explore The Catalog
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="afterInteractive"
        onLoad={() => setRazorpayLoaded(true)}
      />

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-sand-border pb-6">
          <div>
            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-plum-muted hover:text-crimson-800"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Return to Catalog
            </Link>
            <h1 className="mt-2 font-serif text-3xl font-semibold text-obsidian sm:text-4xl">
              Prepaid Checkout
            </h1>
          </div>
          <div className="flex items-center gap-2 text-xs font-medium text-plum-muted">
            <Lock className="h-4 w-4 text-crimson-800" />
            Secured by Razorpay · GST Inclusive
          </div>
        </div>

        <form
          onSubmit={handleSubmitOrder}
          className="grid grid-cols-1 gap-10 lg:grid-cols-12"
        >
          {/* Left: Shipping & Payment */}
          <div className="space-y-8 lg:col-span-7">
            {/* 1. Delivery Address */}
            <section className="rounded-xl border border-sand-border bg-ivory p-6 sm:p-8">
              <h2 className="font-serif text-2xl font-semibold text-obsidian">
                1. Delivery Address (India)
              </h2>
              <p className="mt-1 text-xs text-plum-muted">
                Enter your shipping details for pan-India courier dispatch.
              </p>

              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.14em] text-obsidian">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.fullName}
                    onChange={(e) =>
                      setForm({ ...form, fullName: e.target.value })
                    }
                    placeholder="Ananya Sharma"
                    className="w-full rounded-xl border border-sand-border bg-alabaster/50 px-4 py-3 text-sm text-obsidian placeholder:text-plum-muted/70 focus:border-crimson-800 focus:bg-ivory focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.14em] text-obsidian">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) =>
                      setForm({ ...form, email: e.target.value })
                    }
                    placeholder="ananya@trendyturn.in"
                    className="w-full rounded-xl border border-sand-border bg-alabaster/50 px-4 py-3 text-sm text-obsidian placeholder:text-plum-muted/70 focus:border-crimson-800 focus:bg-ivory focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.14em] text-obsidian">
                    Mobile Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={form.phone}
                    onChange={(e) =>
                      setForm({ ...form, phone: e.target.value })
                    }
                    placeholder="+91 98201 45678"
                    className="w-full rounded-xl border border-sand-border bg-alabaster/50 px-4 py-3 text-sm text-obsidian placeholder:text-plum-muted/70 focus:border-crimson-800 focus:bg-ivory focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.14em] text-obsidian">
                    House / Flat No., Building &amp; Street *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.address}
                    onChange={(e) =>
                      setForm({ ...form, address: e.target.value })
                    }
                    placeholder="42 Kala Ghoda Lane, Fort"
                    className="w-full rounded-xl border border-sand-border bg-alabaster/50 px-4 py-3 text-sm text-obsidian placeholder:text-plum-muted/70 focus:border-crimson-800 focus:bg-ivory focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.14em] text-obsidian">
                    Landmark / Locality (Optional)
                  </label>
                  <input
                    type="text"
                    value={form.apartment}
                    onChange={(e) =>
                      setForm({ ...form, apartment: e.target.value })
                    }
                    placeholder="Near Jehangir Art Gallery"
                    className="w-full rounded-xl border border-sand-border bg-alabaster/50 px-4 py-3 text-sm text-obsidian placeholder:text-plum-muted/70 focus:border-crimson-800 focus:bg-ivory focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.14em] text-obsidian">
                    City *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    placeholder="Mumbai"
                    className="w-full rounded-xl border border-sand-border bg-alabaster/50 px-4 py-3 text-sm text-obsidian placeholder:text-plum-muted/70 focus:border-crimson-800 focus:bg-ivory focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.14em] text-obsidian">
                    State *
                  </label>
                  <select
                    value={form.state}
                    onChange={(e) =>
                      setForm({ ...form, state: e.target.value })
                    }
                    className="w-full rounded-xl border border-sand-border bg-alabaster/50 px-4 py-3 text-sm text-obsidian focus:border-crimson-800 focus:bg-ivory focus:outline-none"
                  >
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                    <option value="Other Indian State / UT">
                      Other Indian State / UT
                    </option>
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.14em] text-obsidian">
                    PIN Code *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={form.postalCode}
                    onChange={(e) =>
                      setForm({ ...form, postalCode: e.target.value })
                    }
                    placeholder="400001"
                    className="w-full rounded-xl border border-sand-border bg-alabaster/50 px-4 py-3 text-sm text-obsidian placeholder:text-plum-muted/70 focus:border-crimson-800 focus:bg-ivory focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.14em] text-obsidian">
                    Country *
                  </label>
                  <select
                    value={form.country}
                    onChange={(e) =>
                      setForm({ ...form, country: e.target.value })
                    }
                    className="w-full rounded-xl border border-sand-border bg-alabaster/50 px-4 py-3 text-sm text-obsidian focus:border-crimson-800 focus:bg-ivory focus:outline-none"
                  >
                    <option>India</option>
                  </select>
                </div>
              </div>
            </section>

            {/* 2. Delivery Method */}
            <section className="rounded-xl border border-sand-border bg-ivory p-6 sm:p-8">
              <h2 className="font-serif text-2xl font-semibold text-obsidian">
                2. Pan-India Courier Delivery
              </h2>
              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setDeliveryMethod("standard")}
                  className={cn(
                    "flex items-start gap-3 rounded-2xl border p-4 text-left transition cursor-pointer",
                    deliveryMethod === "standard"
                      ? "border-crimson-800 bg-crimson-50/70 ring-1 ring-crimson-800"
                      : "border-sand-border bg-alabaster/40 hover:border-obsidian/40"
                  )}
                >
                  <Truck className="mt-0.5 h-4 w-4 text-crimson-800 shrink-0" />
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.12em] text-obsidian">
                      Express Pan-India (2–4 Days)
                    </p>
                    <p className="mt-1 text-xs text-plum-muted">
                      {shippingCost === 0
                        ? "Complimentary (Order over ₹499)"
                        : formatCurrency(shippingCost)}
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setDeliveryMethod("priority")}
                  className={cn(
                    "flex items-start gap-3 rounded-2xl border p-4 text-left transition cursor-pointer",
                    deliveryMethod === "priority"
                      ? "border-crimson-800 bg-crimson-50/70 ring-1 ring-crimson-800"
                      : "border-sand-border bg-alabaster/40 hover:border-obsidian/40"
                  )}
                >
                  <ShieldCheck className="mt-0.5 h-4 w-4 text-crimson-800 shrink-0" />
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.12em] text-obsidian">
                      Metro Next-Day Air Courier
                    </p>
                    <p className="mt-1 text-xs text-plum-muted">
                      +{formatCurrency(149)} Insured Priority (Mumbai / Delhi /
                      BLR)
                    </p>
                  </div>
                </button>
              </div>
            </section>

            {/* 3. Razorpay Standard Checkout Info */}
            <section className="rounded-xl border border-sand-border bg-ivory p-6 sm:p-8">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl font-semibold text-obsidian">
                  3. Razorpay Prepaid Payment
                </h2>
                <CreditCard className="h-5 w-5 text-crimson-800" />
              </div>
              <p className="mt-1 text-xs text-plum-muted">
                Prepaid orders only (no Cash on Delivery). Clicking &ldquo;Pay
                with Razorpay&rdquo; opens the encrypted Razorpay checkout
                modal.
              </p>

              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="flex items-center gap-3 rounded-xl border border-sand-border bg-alabaster/50 p-3.5 text-xs">
                  <Smartphone className="h-4 w-4 text-crimson-800 shrink-0" />
                  <div>
                    <p className="font-semibold text-obsidian">
                      UPI &amp; QR Scan
                    </p>
                    <p className="text-[11px] text-plum-muted">
                      Google Pay, PhonePe, Paytm, BHIM
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 rounded-xl border border-sand-border bg-alabaster/50 p-3.5 text-xs">
                  <CreditCard className="h-4 w-4 text-crimson-800 shrink-0" />
                  <div>
                    <p className="font-semibold text-obsidian">
                      Cards &amp; NetBanking
                    </p>
                    <p className="text-[11px] text-plum-muted">
                      RuPay, Visa, Mastercard, all major banks
                    </p>
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* Right: Order Summary */}
          <aside className="lg:col-span-5">
            <div className="sticky top-24 rounded-xl border border-sand-border bg-alabaster/65 p-6 sm:p-8">
              <h2 className="font-serif text-2xl font-semibold text-obsidian">
                Order Summary
              </h2>

              <div className="mt-6 max-h-80 space-y-4 overflow-y-auto pr-1">
                {cart.map((item) => (
                  <div key={item.key} className="flex items-center gap-3.5">
                    <div className="relative h-18 w-15 shrink-0 overflow-hidden rounded-xl border border-sand-border bg-ivory">
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="60px"
                        className="object-cover"
                      />
                      <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-crimson-800 px-1 text-[10px] font-bold text-white">
                        {item.quantity}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-serif text-base font-semibold text-obsidian">
                        {item.name}
                      </p>
                      <p className="text-xs text-plum-muted">
                        {item.color} · {item.size}
                      </p>
                    </div>
                    <span className="text-sm font-semibold text-obsidian">
                      {formatCurrency(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Promo Input */}
              <div className="mt-6 border-t border-sand-border pt-5">
                {appliedPromo ? (
                  <div className="flex items-center justify-between rounded-xl border border-crimson-800/30 bg-crimson-50 px-3.5 py-2.5 text-xs">
                    <div className="flex items-center gap-2 text-crimson-900">
                      <Tag className="h-3.5 w-3.5 text-crimson-800" />
                      <span className="font-semibold">{appliedPromo.code}</span>
                      <span className="text-plum-muted">
                        ({appliedPromo.label})
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={removePromoCode}
                      className="text-xs font-semibold text-crimson-800 hover:underline cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={promoInput}
                        onChange={(e) => setPromoInput(e.target.value)}
                        placeholder="Privilege code (TRENDY15)"
                        className="flex-1 rounded-full border border-sand-border bg-ivory px-4 py-2 text-xs text-obsidian placeholder:text-plum-muted focus:border-crimson-800 focus:outline-none"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handlePromo}
                      >
                        Apply
                      </Button>
                    </div>
                    {promoError && (
                      <p className="px-2 text-[11px] text-crimson-700">
                        {promoError}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Totals */}
              <div className="mt-6 space-y-2.5 border-t border-sand-border pt-5 text-sm">
                <div className="flex justify-between text-plum-muted">
                  <span>Subtotal (Incl. GST)</span>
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
                  <span>Pan-India Courier</span>
                  <span className="font-medium text-obsidian">
                    {finalShipping === 0
                      ? "Complimentary"
                      : formatCurrency(finalShipping)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-sand-border pt-3 text-base font-bold text-obsidian">
                  <span>Total Payable</span>
                  <span className="text-crimson-800">
                    {formatCurrency(finalTotal)}
                  </span>
                </div>
              </div>

              <div className="mt-6 space-y-3">
                {orderError && (
                  <p className="rounded-xl border border-crimson-800/30 bg-crimson-50 p-3 text-xs text-crimson-900">
                    {orderError}
                  </p>
                )}
                <Button
                  type="submit"
                  variant="crimson"
                  size="lg"
                  fullWidth
                  isLoading={submittingOrder || verifyingPayment}
                >
                  {verifyingPayment
                    ? "Verifying Payment..."
                    : razorpayLoaded
                      ? `Pay ${formatCurrency(finalTotal)} with Razorpay`
                      : `Complete Prepaid Order · ${formatCurrency(finalTotal)}`}
                </Button>
              </div>

              <p className="mt-4 text-center text-[11px] leading-relaxed text-plum-muted">
                All sales are final (no general returns or COD). See our{" "}
                <Link
                  href="/refund-shipping-policy"
                  className="underline hover:text-crimson-800"
                >
                  Shipping &amp; Policy
                </Link>
                .
              </p>
            </div>
          </aside>
        </form>
      </div>
    </>
  );
}
