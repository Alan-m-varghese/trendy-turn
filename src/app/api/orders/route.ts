import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { createOrderSchema } from "@/lib/security/schemas";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`order-create:${ip}`, {
    limit: 8,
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
    const parsed = createOrderSchema.safeParse(rawBody);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Invalid order details.",
          issues: parsed.error.flatten().fieldErrors,
        },
        { status: 400, headers: rl.headers }
      );
    }

    const body = parsed.data;
    const computedSubtotal = body.items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    if (Math.abs(computedSubtotal - body.subtotal) > 1) {
      return NextResponse.json(
        { error: "Order subtotal mismatch." },
        { status: 400, headers: rl.headers }
      );
    }

    const orderNumber = `TT-IN-${Math.floor(100000 + Math.random() * 900000)}`;

    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        {
          orderNumber,
          totalAmount: body.totalAmount,
          source: "mock",
        },
        { headers: rl.headers }
      );
    }

    const supabase = await createServerSupabaseClient();
    const admin = createAdminSupabaseClient() ?? supabase;
    if (!supabase || !admin) {
      return NextResponse.json(
        { error: "Supabase client unavailable." },
        { status: 500, headers: rl.headers }
      );
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    const { data: orderRow, error: orderError } = await admin
      .from("orders")
      .insert({
        order_number: orderNumber,
        user_id: user?.id ?? null,
        guest_email: user?.email ?? body.customerEmail,
        shipping_address: body.shippingAddress,
        subtotal: computedSubtotal,
        discount_amount: body.discountAmount,
        shipping_fee: body.shippingFee,
        total_amount: body.totalAmount,
        payment_status: "paid",
        order_status: "Pending",
        razorpay_payment_id: `${body.paymentMethod}-DEMO-${Date.now()}`,
      })
      .select("id, order_number, total_amount")
      .single();

    if (orderError || !orderRow) {
      return NextResponse.json(
        { error: orderError?.message ?? "Failed to create order." },
        { status: 500, headers: rl.headers }
      );
    }

    const itemsPayload = body.items.map((item) => ({
      order_id: orderRow.id,
      product_id: item.productId.match(
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
      )
        ? item.productId
        : null,
      title: item.name,
      variant_name: `${item.color} / ${item.size}`,
      quantity: item.quantity,
      unit_price: item.price,
    }));

    await admin.from("order_items").insert(itemsPayload);

    if (body.couponCode) {
      const { data: cpn } = await admin
        .from("coupons")
        .select("id, used_count")
        .eq("code", body.couponCode.toUpperCase())
        .maybeSingle();

      if (cpn) {
        await admin
          .from("coupons")
          .update({ used_count: (cpn.used_count ?? 0) + 1 })
          .eq("id", cpn.id);
      }
    }

    return NextResponse.json(
      {
        id: orderRow.id,
        orderNumber: orderRow.order_number,
        totalAmount: Number(orderRow.total_amount),
        source: "supabase",
      },
      { headers: rl.headers }
    );
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Order failed";
    return NextResponse.json(
      { error: msg },
      { status: 500, headers: rl.headers }
    );
  }
}
