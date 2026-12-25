import crypto from "node:crypto";
import { NextResponse } from "next/server";
import {
  getRazorpayWebhookSecret,
  isSupabaseConfigured,
} from "@/lib/supabase/config";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { finalizePaidOrder } from "@/lib/payments/finalize-order";

function timingSafeHexEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(Buffer.from(a, "utf8"), Buffer.from(b, "utf8"));
}

interface RazorpayWebhookPayload {
  event: string;
  payload?: {
    payment?: {
      entity?: {
        id?: string;
        order_id?: string;
        notes?: Record<string, string>;
      };
    };
  };
}

export async function POST(request: Request) {
  const webhookSecret = getRazorpayWebhookSecret();
  if (!webhookSecret || webhookSecret.includes("your_razorpay_webhook_secret")) {
    return NextResponse.json(
      { error: "RAZORPAY_WEBHOOK_SECRET is not configured." },
      { status: 503 }
    );
  }

  const signature = request.headers.get("x-razorpay-signature") ?? "";
  if (!signature) {
    return NextResponse.json(
      { error: "Missing x-razorpay-signature header." },
      { status: 400 }
    );
  }

  // Verify signature using the raw request body
  const rawBody = await request.text();
  const expectedSignature = crypto
    .createHmac("sha256", webhookSecret)
    .update(rawBody)
    .digest("hex");

  if (!timingSafeHexEqual(expectedSignature, signature)) {
    return NextResponse.json(
      { error: "Invalid Razorpay webhook signature." },
      { status: 401 }
    );
  }

  let parsed: RazorpayWebhookPayload;
  try {
    parsed = JSON.parse(rawBody) as RazorpayWebhookPayload;
  } catch {
    return NextResponse.json(
      { error: "Malformed JSON webhook body." },
      { status: 400 }
    );
  }

  const paymentEntity = parsed.payload?.payment?.entity;
  const razorpayPaymentId = paymentEntity?.id ?? "";
  const razorpayOrderId = paymentEntity?.order_id ?? "";
  const supabaseOrderId = paymentEntity?.notes?.supabase_order_id;

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ received: true, mode: "mock" });
  }

  if (parsed.event === "payment.captured" && razorpayPaymentId) {
    const result = await finalizePaidOrder({
      supabaseOrderId,
      razorpayOrderId,
      razorpayPaymentId,
    });

    if (!result.ok) {
      return NextResponse.json(
        { error: result.error ?? "Failed to finalize captured payment." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      received: true,
      event: parsed.event,
      orderNumber: result.orderNumber,
      alreadyPaid: result.alreadyPaid,
    });
  }

  if (parsed.event === "payment.failed" && razorpayOrderId) {
    const admin = createAdminSupabaseClient();
    if (admin) {
      await admin
        .from("orders")
        .update({ payment_status: "failed" })
        .eq("razorpay_order_id", razorpayOrderId)
        .neq("payment_status", "paid");
    }
    return NextResponse.json({ received: true, event: parsed.event });
  }

  return NextResponse.json({ received: true, event: parsed.event });
}
