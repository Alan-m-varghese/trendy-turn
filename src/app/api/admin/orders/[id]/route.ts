import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/supabase/auth-guard";
import { updateOrderFulfillmentSchema } from "@/lib/security/schemas";
import { sendShippingNotificationEmail } from "@/lib/email/resend";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminSession();
  if (!auth.authorized) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await params;
  const rawBody = await request.json().catch(() => null);
  const parsed = updateOrderFulfillmentSchema.safeParse(rawBody);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message ?? "Invalid fulfillment data.",
      },
      { status: 400 }
    );
  }

  const body = parsed.data;

  if (auth.mode === "mock" || !auth.adminClient) {
    return NextResponse.json({ ok: true, id, mode: "mock", emailSent: false });
  }

  const db = auth.adminClient;

  // Check previous state so we don't spam duplicate shipping emails on unrelated edits
  const { data: previousOrder } = await db
    .from("orders")
    .select("order_status, tracking_id")
    .eq("id", id)
    .maybeSingle();

  const { data: updatedOrder, error } = await db
    .from("orders")
    .update({
      order_status: body.status,
      tracking_courier: body.courierName || null,
      tracking_id: body.trackingId || null,
      internal_note: body.internalNote || null,
    })
    .eq("id", id)
    .select(
      "order_number, guest_email, shipping_address, order_status, tracking_courier, tracking_id"
    )
    .single();

  if (error || !updatedOrder) {
    return NextResponse.json(
      { error: error?.message ?? "Failed to update order" },
      { status: 500 }
    );
  }

  let emailSent = false;
  const shouldNotifyShipped =
    body.status === "Shipped" &&
    Boolean(body.trackingId) &&
    (previousOrder?.order_status !== "Shipped" ||
      previousOrder?.tracking_id !== body.trackingId);

  if (shouldNotifyShipped && updatedOrder.guest_email) {
    const addr = (updatedOrder.shipping_address ?? {}) as Record<
      string,
      string
    >;
    const res = await sendShippingNotificationEmail({
      to: updatedOrder.guest_email,
      customerName: addr.fullName ?? "Customer",
      orderNumber: updatedOrder.order_number,
      courierName: body.courierName || "Express Courier",
      trackingId: body.trackingId,
      shippingAddress: addr,
    });
    emailSent = res.sent;
  }

  return NextResponse.json({ ok: true, id, mode: "supabase", emailSent });
}
