import { NextResponse } from "next/server";
import Razorpay from "razorpay";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import {
  getRazorpayKeyId,
  getRazorpayKeySecret,
  isRazorpayConfigured,
  isSupabaseConfigured,
} from "@/lib/supabase/config";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { createRazorpayOrderSchema } from "@/lib/security/schemas";
import { MOCK_PRODUCTS } from "@/data/mockProducts";
import { FREE_SHIPPING_THRESHOLD, PROMO_CODES } from "@/lib/utils";

interface ResolvedLineItem {
  productId: string | null;
  variantId: string | null;
  title: string;
  variantName: string;
  quantity: number;
  unitPrice: number;
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`checkout-create:${ip}`, {
    limit: 10,
    windowMs: 60_000,
  });

  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many checkout requests. Please wait a minute." },
      { status: 429, headers: rl.headers }
    );
  }

  try {
    const rawBody = await request.json().catch(() => null);
    const parsed = createRazorpayOrderSchema.safeParse(rawBody);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ?? "Invalid checkout request data.",
          issues: parsed.error.flatten().fieldErrors,
        },
        { status: 400, headers: rl.headers }
      );
    }

    const body = parsed.data;
    const resolvedItems: ResolvedLineItem[] = [];
    let subtotal = 0;

    // 1. Resolve real prices & verify stock on the server (never trust client price)
    if (isSupabaseConfigured()) {
      const supabase = await createServerSupabaseClient();
      const db = createAdminSupabaseClient() ?? supabase;
      if (!db) {
        return NextResponse.json(
          { error: "Database client unavailable." },
          { status: 500, headers: rl.headers }
        );
      }

      for (const item of body.items) {
        type ResolvedVariantRow = {
          id: string;
          product_id: string;
          name: string;
          price: number | null;
          stock_quantity: number;
          products: {
            id: string;
            title: string;
            base_price: number;
            is_active: boolean;
          } | null;
        };

        let variantRow: ResolvedVariantRow | null = null;

        if (item.variantId && UUID_REGEX.test(item.variantId)) {
          const { data } = await db
            .from("product_variants")
            .select(
              "id, product_id, name, price, stock_quantity, products (id, title, base_price, is_active)"
            )
            .eq("id", item.variantId)
            .maybeSingle();
          variantRow = (data as unknown as ResolvedVariantRow | null) ?? null;
        } else if (UUID_REGEX.test(item.productId)) {
          const { data: prodVariants } = await db
            .from("product_variants")
            .select(
              "id, product_id, name, price, stock_quantity, products (id, title, base_price, is_active)"
            )
            .eq("product_id", item.productId);
          const list: ResolvedVariantRow[] = Array.isArray(prodVariants)
            ? (prodVariants as unknown as ResolvedVariantRow[])
            : [];
          variantRow =
            list.find(
              (v) =>
                v.name.toLowerCase().includes(item.color.toLowerCase()) &&
                v.name.toLowerCase().includes(item.size.toLowerCase())
            ) ??
            list.find((v) =>
              v.name.toLowerCase().includes(item.color.toLowerCase())
            ) ??
            list[0] ??
            null;
        } else if (item.slug) {
          const { data: prod } = await db
            .from("products")
            .select(
              "id, title, base_price, is_active, product_variants (id, product_id, name, price, stock_quantity)"
            )
            .eq("slug", item.slug)
            .maybeSingle();

          const list = Array.isArray(prod?.product_variants)
            ? prod.product_variants
            : [];
          const matched = list[0];
          if (prod && matched) {
            variantRow = {
              id: matched.id,
              product_id: prod.id,
              name: matched.name,
              price: matched.price,
              stock_quantity: matched.stock_quantity,
              products: {
                id: prod.id,
                title: prod.title,
                base_price: prod.base_price,
                is_active: prod.is_active,
              },
            };
          }
        }

        if (!variantRow || !variantRow.products || !variantRow.products.is_active) {
          return NextResponse.json(
            { error: "One or more items in your bag are no longer available." },
            { status: 400, headers: rl.headers }
          );
        }

        if (variantRow.stock_quantity < item.quantity) {
          return NextResponse.json(
            {
              error: `Insufficient stock for ${variantRow.products.title} (${variantRow.name}). Only ${variantRow.stock_quantity} left.`,
            },
            { status: 409, headers: rl.headers }
          );
        }

        const unitPrice =
          variantRow.price !== null
            ? Number(variantRow.price)
            : Number(variantRow.products.base_price);

        subtotal += unitPrice * item.quantity;
        resolvedItems.push({
          productId: variantRow.product_id,
          variantId: variantRow.id,
          title: variantRow.products.title,
          variantName: variantRow.name,
          quantity: item.quantity,
          unitPrice,
        });
      }
    } else {
      // Mock catalog fallback when Supabase env vars are not yet populated
      for (const item of body.items) {
        const mockProd = MOCK_PRODUCTS.find(
          (p) => p.id === item.productId || p.slug === item.slug
        );
        if (!mockProd || !mockProd.inStock) {
          return NextResponse.json(
            { error: "One or more items are unavailable." },
            { status: 400, headers: rl.headers }
          );
        }
        const match = mockProd.variantMatrix.find(
          (v) => v.color === item.color && v.size === item.size
        );
        const stock = match?.stock ?? 10;
        if (stock < item.quantity) {
          return NextResponse.json(
            { error: `Insufficient stock for ${mockProd.name}.` },
            { status: 409, headers: rl.headers }
          );
        }
        const unitPrice = match?.price ?? mockProd.price;
        subtotal += unitPrice * item.quantity;
        resolvedItems.push({
          productId: null,
          variantId: null,
          title: mockProd.name,
          variantName: `${item.color} / ${item.size}`,
          quantity: item.quantity,
          unitPrice,
        });
      }
    }

    // 2. Re-validate coupon rules on the server
    let discountAmount = 0;
    let verifiedCouponCode: string | null = null;

    if (body.couponCode) {
      const normalized = body.couponCode.trim().toUpperCase();

      if (isSupabaseConfigured()) {
        const supabase = await createServerSupabaseClient();
        const db = createAdminSupabaseClient() ?? supabase;
        const { data: coupon } = db
          ? await db
              .from("coupons")
              .select("*")
              .eq("code", normalized)
              .eq("is_active", true)
              .maybeSingle()
          : { data: null };

        if (!coupon) {
          return NextResponse.json(
            { error: "Applied coupon is invalid or inactive." },
            { status: 400, headers: rl.headers }
          );
        }
        if (coupon.expires_at && new Date(coupon.expires_at) < new Date()) {
          return NextResponse.json(
            { error: "Applied coupon has expired." },
            { status: 400, headers: rl.headers }
          );
        }
        if (coupon.max_uses && coupon.used_count >= coupon.max_uses) {
          return NextResponse.json(
            { error: "Applied coupon has reached its redemption limit." },
            { status: 400, headers: rl.headers }
          );
        }
        if (subtotal < Number(coupon.min_order_amount ?? 0)) {
          return NextResponse.json(
            {
              error: `Coupon ${normalized} requires a minimum order of ₹${Number(coupon.min_order_amount)}.`,
            },
            { status: 400, headers: rl.headers }
          );
        }

        verifiedCouponCode = coupon.code;
        discountAmount =
          coupon.discount_type === "flat"
            ? Math.min(subtotal, Number(coupon.discount_value))
            : Math.round(
                subtotal * (Number(coupon.discount_value) / 100) * 100
              ) / 100;
      } else {
        const local = PROMO_CODES[normalized];
        if (local) {
          verifiedCouponCode = normalized;
          discountAmount =
            Math.round(subtotal * local.discountRate * 100) / 100;
        }
      }
    }

    const afterDiscount = Math.max(0, subtotal - discountAmount);
    const baseShipping =
      afterDiscount === 0 || afterDiscount >= FREE_SHIPPING_THRESHOLD ? 0 : 49;
    const priorityUpgrade = body.deliveryMethod === "priority" ? 149 : 0;
    const shippingFee = baseShipping + priorityUpgrade;
    const totalInr = Math.max(1, Math.round((afterDiscount + shippingFee) * 100) / 100);
    const amountPaise = Math.round(totalInr * 100);
    const orderNumber = `TT-IN-${Math.floor(100000 + Math.random() * 900000)}`;

    let supabaseOrderId = `ord-local-${Date.now()}`;

    // 3. Create Pending order in Supabase
    if (isSupabaseConfigured()) {
      const supabase = await createServerSupabaseClient();
      const admin = createAdminSupabaseClient() ?? supabase;
      if (!supabase || !admin) {
        return NextResponse.json(
          { error: "Database client unavailable." },
          { status: 500, headers: rl.headers }
        );
      }

      const {
        data: { user },
      } = await supabase.auth.getUser();

      const { data: orderRow, error: orderErr } = await admin
        .from("orders")
        .insert({
          order_number: orderNumber,
          user_id: user?.id ?? null,
          guest_email: user?.email ?? body.customerEmail,
          shipping_address: body.shippingAddress,
          subtotal,
          discount_amount: discountAmount,
          shipping_fee: shippingFee,
          total_amount: totalInr,
          payment_status: "pending",
          order_status: "Pending",
          coupon_code: verifiedCouponCode,
        })
        .select("id")
        .single();

      if (orderErr || !orderRow) {
        return NextResponse.json(
          { error: orderErr?.message ?? "Failed to create pending order." },
          { status: 500, headers: rl.headers }
        );
      }

      supabaseOrderId = orderRow.id;

      const { error: itemsErr } = await admin.from("order_items").insert(
        resolvedItems.map((item) => ({
          order_id: supabaseOrderId,
          product_id: item.productId,
          variant_id: item.variantId,
          title: item.title,
          variant_name: item.variantName,
          quantity: item.quantity,
          unit_price: item.unitPrice,
        }))
      );

      if (itemsErr) {
        await admin.from("orders").delete().eq("id", supabaseOrderId);
        return NextResponse.json(
          { error: itemsErr.message ?? "Failed to record order items." },
          { status: 500, headers: rl.headers }
        );
      }
    }

    // 4. Create Razorpay Order via Razorpay Node SDK
    if (!isRazorpayConfigured()) {
      return NextResponse.json(
        {
          mode: "demo",
          orderId: supabaseOrderId,
          orderNumber,
          razorpayOrderId: `order_demo_${Date.now()}`,
          amountPaise,
          currency: "INR",
          totalInr,
          keyId: null,
        },
        { headers: rl.headers }
      );
    }

    const razorpay = new Razorpay({
      key_id: getRazorpayKeyId(),
      key_secret: getRazorpayKeySecret(),
    });

    let rzpOrder: { id: string; amount: number | string; currency: string };
    try {
      rzpOrder = await razorpay.orders.create({
        amount: amountPaise,
        currency: "INR",
        receipt: orderNumber,
        notes: {
          supabase_order_id: supabaseOrderId,
          order_number: orderNumber,
          coupon_code: verifiedCouponCode ?? "",
        },
      });
    } catch (rzpErr) {
      if (isSupabaseConfigured()) {
        const admin = createAdminSupabaseClient();
        if (admin) {
          await admin.from("orders").delete().eq("id", supabaseOrderId);
        }
      }
      throw rzpErr;
    }

    if (isSupabaseConfigured()) {
      const admin = createAdminSupabaseClient();
      if (admin) {
        await admin
          .from("orders")
          .update({ razorpay_order_id: rzpOrder.id })
          .eq("id", supabaseOrderId);
      }
    }

    return NextResponse.json(
      {
        mode: "razorpay",
        orderId: supabaseOrderId,
        orderNumber,
        razorpayOrderId: rzpOrder.id,
        amountPaise: rzpOrder.amount,
        currency: rzpOrder.currency,
        totalInr,
        keyId: getRazorpayKeyId(),
      },
      { headers: rl.headers }
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to initialize Razorpay order.";
    return NextResponse.json(
      { error: message },
      { status: 500, headers: rl.headers }
    );
  }
}
