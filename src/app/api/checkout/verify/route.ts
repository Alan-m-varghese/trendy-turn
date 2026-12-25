import crypto from "node:crypto";
import { NextResponse } from "next/server";
import {
  getRazorpayKeySecret,
  isRazorpayConfigured,
  isSupabaseConfigured,
} from "@/lib/supabase/config";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { verifyRazorpayPaymentSchema } from "@/lib/security/schemas";
import { finalizePaidOrder } from "@/lib/payments/finalize-order";

function timingSafeHexEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(Buffer.from(a, "utf8"), Buffer.from(b, "utf8"));
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`checkout-verify:${ip}`, {
    limit: 15,
    windowMs: 60_000,
  });

  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many verification attempts." },
      { status: 429, headers: rl.headers }
    );
  }

  try {
    const rawBody = await request.json().catch(() => null);
    const parsed = verifyRazorpayPaymentSchema.safeParse(rawBody);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ?? "Invalid payment signature payload.",
        },
        { status: 400, headers: rl.headers }
      );
    }

    const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } =
      parsed.data;

    // Demo fallback only allowed in non-production when Razorpay keys are not yet configured
    if (!isRazorpayConfigured()) {
      if (
        process.env.NODE_ENV !== "production" &&
        razorpay_order_id.startsWith("order_demo_")
      ) {
        if (isSupabaseConfigured()) {
          const finalized = await finalizePaidOrder({
            supabaseOrderId: orderId,
            razorpayOrderId: razorpay_order_id,
            razorpayPaymentId: razorpay_payment_id,
          });
          if (finalized.ok) {
            return NextResponse.json(
              {
                verified: true,
                mode: "demo",
                orderId,
                orderNumber: finalized.orderNumber,
                totalAmount: finalized.totalAmount,
                paymentId: razorpay_payment_id,
                emailSent: finalized.emailSent,
              },
              { headers: rl.headers }
            );
          }
        }

        return NextResponse.json(
          {
            verified: true,
            mode: "demo",
            orderId,
            paymentId: razorpay_payment_id,
          },
          { headers: rl.headers }
        );
      }
      return NextResponse.json(
        { error: "Razorpay keys are not configured on the server." },
        { status: 503, headers: rl.headers }
      );
    }

    const expectedSignature = crypto
      .createHmac("sha256", getRazorpayKeySecret())
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (!timingSafeHexEqual(expectedSignature, razorpay_signature)) {
      return NextResponse.json(
        { verified: false, error: "Invalid Razorpay payment signature." },
        { status: 400, headers: rl.headers }
      );
    }

    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        {
          verified: true,
          mode: "mock",
          orderId,
          paymentId: razorpay_payment_id,
        },
        { headers: rl.headers }
      );
    }

    const finalized = await finalizePaidOrder({
      supabaseOrderId: orderId,
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
    });

    if (!finalized.ok) {
      return NextResponse.json(
        { verified: false, error: finalized.error ?? "Could not finalize order." },
        { status: 500, headers: rl.headers }
      );
    }

    return NextResponse.json(
      {
        verified: true,
        orderNumber: finalized.orderNumber,
        totalAmount: finalized.totalAmount,
        paymentId: razorpay_payment_id,
        emailSent: finalized.emailSent,
        alreadyPaid: finalized.alreadyPaid,
      },
      { headers: rl.headers }
    );
  } catch (err) {
    const msg =
      err instanceof Error ? err.message : "Payment verification failed.";
    return NextResponse.json(
      { verified: false, error: msg },
      { status: 500, headers: rl.headers }
    );
  }
}
