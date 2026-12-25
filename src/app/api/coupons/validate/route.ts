import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { validateCouponSchema } from "@/lib/security/schemas";
import { PROMO_CODES } from "@/lib/utils";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`coupon-validate:${ip}`, {
    limit: 10,
    windowMs: 60_000,
  });

  if (!rl.allowed) {
    return NextResponse.json(
      {
        valid: false,
        error: "Too many coupon attempts. Please wait a minute and try again.",
      },
      { status: 429, headers: rl.headers }
    );
  }

  try {
    const rawBody = await request.json().catch(() => null);
    const parsed = validateCouponSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        {
          valid: false,
          error: parsed.error.issues[0]?.message ?? "Invalid coupon payload.",
        },
        { status: 400, headers: rl.headers }
      );
    }

    const normalized = parsed.data.code.toUpperCase();
    const subtotal = parsed.data.subtotal;

    if (!isSupabaseConfigured()) {
      const local = PROMO_CODES[normalized];
      if (!local) {
        return NextResponse.json(
          { valid: false, error: "Invalid code. Try TRENDY15 or TURN10." },
          { status: 404, headers: rl.headers }
        );
      }
      return NextResponse.json(
        {
          valid: true,
          code: normalized,
          discountType: "percentage",
          discountValue: Math.round(local.discountRate * 100),
          label: local.label,
        },
        { headers: rl.headers }
      );
    }

    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      return NextResponse.json(
        { valid: false, error: "Database connection unavailable." },
        { status: 500, headers: rl.headers }
      );
    }

    const { data: coupon, error } = await supabase
      .from("coupons")
      .select("*")
      .eq("code", normalized)
      .eq("is_active", true)
      .maybeSingle();

    if (error || !coupon) {
      return NextResponse.json(
        { valid: false, error: "Coupon code is invalid or inactive." },
        { status: 404, headers: rl.headers }
      );
    }

    if (coupon.expires_at && new Date(coupon.expires_at) < new Date()) {
      return NextResponse.json(
        { valid: false, error: "This coupon has expired." },
        { status: 400, headers: rl.headers }
      );
    }

    if (coupon.max_uses && coupon.used_count >= coupon.max_uses) {
      return NextResponse.json(
        { valid: false, error: "This coupon has reached its usage limit." },
        { status: 400, headers: rl.headers }
      );
    }

    if (subtotal > 0 && subtotal < Number(coupon.min_order_amount)) {
      return NextResponse.json(
        {
          valid: false,
          error: `Minimum order of ₹${Number(coupon.min_order_amount)} required.`,
        },
        { status: 400, headers: rl.headers }
      );
    }

    const label =
      coupon.discount_type === "percentage"
        ? `${Number(coupon.discount_value)}% Off`
        : `₹${Number(coupon.discount_value)} Off`;

    return NextResponse.json(
      {
        valid: true,
        code: coupon.code,
        discountType: coupon.discount_type,
        discountValue: Number(coupon.discount_value),
        minOrderAmount: Number(coupon.min_order_amount),
        label,
      },
      { headers: rl.headers }
    );
  } catch {
    return NextResponse.json(
      { valid: false, error: "Could not validate coupon code." },
      { status: 500, headers: rl.headers }
    );
  }
}
