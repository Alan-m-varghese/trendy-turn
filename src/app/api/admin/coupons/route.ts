import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/supabase/auth-guard";
import { createCouponSchema } from "@/lib/security/schemas";

export async function POST(request: Request) {
  const auth = await requireAdminSession();
  if (!auth.authorized) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const rawBody = await request.json().catch(() => null);
  const parsed = createCouponSchema.safeParse(rawBody);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid coupon payload." },
      { status: 400 }
    );
  }

  const body = parsed.data;

  if (auth.mode === "mock" || !auth.adminClient) {
    return NextResponse.json({
      coupon: {
        ...body,
        code: body.code.toUpperCase(),
        id: `cpn-${Date.now()}`,
        usageCount: 0,
      },
      mode: "mock",
    });
  }

  const { data, error } = await auth.adminClient
    .from("coupons")
    .insert({
      code: body.code.toUpperCase(),
      discount_type: body.discountType,
      discount_value: body.discountValue,
      min_order_amount: body.minOrderValue,
      expires_at: body.expiryDate
        ? new Date(`${body.expiryDate}T23:59:59Z`).toISOString()
        : null,
      is_active: body.active,
    })
    .select("*")
    .single();

  if (error || !data) {
    return NextResponse.json(
      { error: error?.message ?? "Failed to create coupon" },
      { status: 500 }
    );
  }

  return NextResponse.json({
    coupon: {
      id: data.id,
      code: data.code,
      discountType: data.discount_type,
      discountValue: Number(data.discount_value),
      minOrderValue: Number(data.min_order_amount ?? 0),
      expiryDate: data.expires_at
        ? String(data.expires_at).slice(0, 10)
        : "2027-12-31",
      usageCount: Number(data.used_count ?? 0),
      active: Boolean(data.is_active),
    },
    mode: "supabase",
  });
}
