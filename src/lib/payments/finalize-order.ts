import { revalidateTag } from "next/cache";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { sendOrderConfirmationEmail } from "@/lib/email/resend";

interface FinalizeOrderParams {
  supabaseOrderId?: string;
  razorpayOrderId?: string;
  razorpayPaymentId: string;
}

export async function finalizePaidOrder({
  supabaseOrderId,
  razorpayOrderId,
  razorpayPaymentId,
}: FinalizeOrderParams): Promise<{
  ok: boolean;
  alreadyPaid?: boolean;
  orderNumber?: string;
  totalAmount?: number;
  emailSent?: boolean;
  error?: string;
}> {
  const admin =
    createAdminSupabaseClient() ?? (await createServerSupabaseClient());

  if (!admin) {
    return { ok: false, error: "Database client unavailable." };
  }

  // Locate the target order first
  let lookup = admin.from("orders").select("id");
  if (supabaseOrderId) {
    lookup = lookup.eq("id", supabaseOrderId);
  } else if (razorpayOrderId) {
    lookup = lookup.eq("razorpay_order_id", razorpayOrderId);
  } else {
    return { ok: false, error: "Missing order identifier." };
  }

  const { data: existingOrder, error: findErr } = await lookup.maybeSingle();
  if (findErr || !existingOrder) {
    return { ok: false, error: findErr?.message ?? "Order not found." };
  }

  // Atomically claim the transition from unpaid -> paid (idempotency guard)
  const { data: updatedOrder, error: updateErr } = await admin
    .from("orders")
    .update({
      payment_status: "paid",
      order_status: "Confirmed",
      razorpay_payment_id: razorpayPaymentId,
    })
    .eq("id", existingOrder.id)
    .neq("payment_status", "paid")
    .select(
      "id, order_number, guest_email, shipping_address, subtotal, discount_amount, shipping_fee, total_amount, coupon_code"
    )
    .maybeSingle();

  if (updateErr) {
    return { ok: false, error: updateErr.message };
  }

  // If null, another request (verify vs webhook) already finalized this order
  if (!updatedOrder) {
    const { data: alreadyRow } = await admin
      .from("orders")
      .select("order_number, total_amount")
      .eq("id", existingOrder.id)
      .maybeSingle();

    return {
      ok: true,
      alreadyPaid: true,
      orderNumber: alreadyRow?.order_number,
      totalAmount: alreadyRow ? Number(alreadyRow.total_amount) : undefined,
      emailSent: false,
    };
  }

  // Fetch line items to decrement variant stock & render confirmation email
  const { data: orderItems } = await admin
    .from("order_items")
    .select("variant_id, title, variant_name, quantity, unit_price")
    .eq("order_id", updatedOrder.id);

  if (Array.isArray(orderItems)) {
    for (const item of orderItems) {
      if (!item.variant_id) continue;
      const { data: variantRow } = await admin
        .from("product_variants")
        .select("stock_quantity")
        .eq("id", item.variant_id)
        .maybeSingle();

      if (variantRow) {
        const nextStock = Math.max(
          0,
          Number(variantRow.stock_quantity) - Number(item.quantity)
        );
        await admin
          .from("product_variants")
          .update({ stock_quantity: nextStock })
          .eq("id", item.variant_id);
      }
    }
  }

  // Increment coupon used_count if applicable
  if (updatedOrder.coupon_code) {
    const { data: couponRow } = await admin
      .from("coupons")
      .select("id, used_count")
      .eq("code", String(updatedOrder.coupon_code).toUpperCase())
      .maybeSingle();

    if (couponRow) {
      await admin
        .from("coupons")
        .update({ used_count: Number(couponRow.used_count ?? 0) + 1 })
        .eq("id", couponRow.id);
    }
  }

  const shippingAddress = (updatedOrder.shipping_address ?? {}) as Record<
    string,
    string
  >;

  const emailResult = await sendOrderConfirmationEmail({
    to: updatedOrder.guest_email ?? "",
    customerName: shippingAddress.fullName ?? "Customer",
    orderNumber: updatedOrder.order_number,
    items: (orderItems ?? []).map((it) => ({
      title: it.title,
      variantName: it.variant_name,
      quantity: Number(it.quantity),
      unitPrice: Number(it.unit_price),
    })),
    subtotal: Number(updatedOrder.subtotal),
    discount: Number(updatedOrder.discount_amount ?? 0),
    shippingFee: Number(updatedOrder.shipping_fee ?? 0),
    total: Number(updatedOrder.total_amount),
    shippingAddress,
  });

  revalidateTag("catalog");
  revalidateTag("products");

  return {
    ok: true,
    alreadyPaid: false,
    orderNumber: updatedOrder.order_number,
    totalAmount: Number(updatedOrder.total_amount),
    emailSent: emailResult.sent,
  };
}
