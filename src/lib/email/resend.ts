import nodemailer from "nodemailer";
import { Resend } from "resend";
import {
  getGmailAppPassword,
  getGmailUser,
  getResendFromEmail,
  isGmailSmtpConfigured,
  isResendConfigured,
} from "@/lib/supabase/config";
import { formatCurrency } from "@/lib/utils";

interface EmailOrderItem {
  title: string;
  variantName: string;
  quantity: number;
  unitPrice: number;
}

interface ShippingAddressPayload {
  fullName?: string;
  phone?: string;
  address?: string;
  apartment?: string;
  city?: string;
  state?: string;
  postalCode?: string;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

async function deliverTransactionalEmail(params: {
  to: string;
  subject: string;
  html: string;
}): Promise<{ sent: boolean; skipped?: boolean; error?: string }> {
  if (!params.to) {
    return { sent: false, skipped: true };
  }

  try {
    if (isGmailSmtpConfigured()) {
      const gmailUser = getGmailUser();
      const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: gmailUser,
          pass: getGmailAppPassword(),
        },
      });

      await transporter.sendMail({
        from: `"Trendy Turn" <${gmailUser}>`,
        to: params.to,
        subject: params.subject,
        html: params.html,
      });
      return { sent: true };
    }

    if (isResendConfigured()) {
      const resend = new Resend(process.env.RESEND_API_KEY);
      const { error } = await resend.emails.send({
        from: getResendFromEmail(),
        to: params.to,
        subject: params.subject,
        html: params.html,
      });
      if (error) {
        return { sent: false, error: error.message };
      }
      return { sent: true };
    }

    return { sent: false, skipped: true };
  } catch (err) {
    return {
      sent: false,
      error: err instanceof Error ? err.message : "Email delivery error",
    };
  }
}

export async function sendOrderConfirmationEmail(params: {
  to: string;
  customerName: string;
  orderNumber: string;
  items: EmailOrderItem[];
  subtotal: number;
  discount: number;
  shippingFee: number;
  total: number;
  shippingAddress: ShippingAddressPayload;
}): Promise<{ sent: boolean; skipped?: boolean; error?: string }> {
  if ((!isGmailSmtpConfigured() && !isResendConfigured()) || !params.to) {
    return { sent: false, skipped: true };
  }

  try {
    const rowsHtml = params.items
      .map(
        (item) => `
        <tr>
          <td style="padding:10px 0;border-bottom:1px solid #e6d8d0;font-size:13px;color:#18100f;">
            <strong>${escapeHtml(item.title)}</strong><br/>
            <span style="font-size:11px;color:#63514e;">${escapeHtml(item.variantName)} × ${item.quantity}</span>
          </td>
          <td style="padding:10px 0;border-bottom:1px solid #e6d8d0;text-align:right;font-size:13px;font-weight:600;color:#18100f;">
            ${escapeHtml(formatCurrency(item.unitPrice * item.quantity))}
          </td>
        </tr>`
      )
      .join("");

    const addr = params.shippingAddress;
    const addrText = [
      addr.address,
      addr.apartment,
      addr.city,
      addr.state,
      addr.postalCode,
    ]
      .filter(Boolean)
      .join(", ");

    const html = `
      <div style="background:#fcf9f7;padding:32px 16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#18100f;">
        <div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e6d8d0;border-radius:14px;overflow:hidden;">
          <div style="background:#7a0d09;padding:24px 28px;color:#ffffff;">
            <p style="margin:0;font-size:11px;letter-spacing:0.2em;text-transform:uppercase;opacity:0.85;">TRENDY TURN · ONLINE SHOPPY</p>
            <h1 style="margin:8px 0 0;font-size:22px;font-weight:700;">Order Confirmed · ${escapeHtml(params.orderNumber)}</h1>
          </div>
          <div style="padding:24px 28px;">
            <p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#63514e;">
              Hi ${escapeHtml(params.customerName || "Customer")}, thank you for your prepaid order! Our team is inspecting and packing your items for pan-India dispatch.
            </p>
            <table style="width:100%;border-collapse:collapse;">
              ${rowsHtml}
            </table>
            <div style="margin-top:16px;font-size:13px;color:#63514e;">
              <div style="display:flex;justify-content:space-between;margin-bottom:6px;">
                <span>Subtotal (Incl. GST)</span>
                <strong style="color:#18100f;">${escapeHtml(formatCurrency(params.subtotal))}</strong>
              </div>
              ${
                params.discount > 0
                  ? `<div style="display:flex;justify-content:space-between;margin-bottom:6px;color:#7a0d09;">
                      <span>Coupon Discount</span>
                      <strong>-${escapeHtml(formatCurrency(params.discount))}</strong>
                    </div>`
                  : ""
              }
              <div style="display:flex;justify-content:space-between;margin-bottom:10px;">
                <span>Courier Shipping</span>
                <strong style="color:#18100f;">${params.shippingFee === 0 ? "Complimentary" : escapeHtml(formatCurrency(params.shippingFee))}</strong>
              </div>
              <div style="display:flex;justify-content:space-between;padding-top:10px;border-top:1px solid #e6d8d0;font-size:15px;color:#18100f;">
                <strong>Total Paid</strong>
                <strong style="color:#7a0d09;">${escapeHtml(formatCurrency(params.total))}</strong>
              </div>
            </div>
            <div style="margin-top:20px;padding:14px;background:#f5eee9;border-radius:10px;font-size:12px;color:#63514e;">
              <strong style="color:#18100f;display:block;margin-bottom:4px;">Delivery Address</strong>
              ${escapeHtml(addr.fullName || params.customerName)} (${escapeHtml(addr.phone || "")})<br/>
              ${escapeHtml(addrText)}
            </div>
          </div>
        </div>
      </div>
    `;

    return deliverTransactionalEmail({
      to: params.to,
      subject: `Order Confirmed (${params.orderNumber}) — Trendy Turn`,
      html,
    });
  } catch (err) {
    return {
      sent: false,
      error: err instanceof Error ? err.message : "Resend error",
    };
  }
}

export async function sendShippingNotificationEmail(params: {
  to: string;
  customerName: string;
  orderNumber: string;
  courierName: string;
  trackingId: string;
  shippingAddress: ShippingAddressPayload;
}): Promise<{ sent: boolean; skipped?: boolean; error?: string }> {
  if ((!isGmailSmtpConfigured() && !isResendConfigured()) || !params.to) {
    return { sent: false, skipped: true };
  }

  try {
    const addr = params.shippingAddress;
    const addrText = [
      addr.address,
      addr.apartment,
      addr.city,
      addr.state,
      addr.postalCode,
    ]
      .filter(Boolean)
      .join(", ");

    const html = `
      <div style="background:#fcf9f7;padding:32px 16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#18100f;">
        <div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e6d8d0;border-radius:14px;overflow:hidden;">
          <div style="background:#7a0d09;padding:24px 28px;color:#ffffff;">
            <p style="margin:0;font-size:11px;letter-spacing:0.2em;text-transform:uppercase;opacity:0.85;">TRENDY TURN · DISPATCH UPDATE</p>
            <h1 style="margin:8px 0 0;font-size:22px;font-weight:700;">Your Order Has Shipped!</h1>
          </div>
          <div style="padding:24px 28px;font-size:14px;line-height:1.6;color:#63514e;">
            <p style="margin:0 0 16px;">
              Hi ${escapeHtml(params.customerName || "Customer")}, great news—your order <strong style="color:#18100f;">${escapeHtml(params.orderNumber)}</strong> has been dispatched!
            </p>
            <div style="padding:16px;background:#fdf4f3;border:1px solid #f9e6e4;border-radius:10px;margin-bottom:18px;">
              <p style="margin:0 0 6px;font-size:12px;color:#7a0d09;font-weight:700;text-transform:uppercase;letter-spacing:0.1em;">Tracking Details</p>
              <p style="margin:0;font-size:13px;color:#18100f;">
                Courier Partner: <strong>${escapeHtml(params.courierName || "Express Courier")}</strong><br/>
                Tracking ID / AWB: <strong style="font-family:monospace;">${escapeHtml(params.trackingId)}</strong>
              </p>
            </div>
            <div style="padding:14px;background:#f5eee9;border-radius:10px;font-size:12px;color:#63514e;">
              <strong style="color:#18100f;display:block;margin-bottom:4px;">Shipping To</strong>
              ${escapeHtml(addr.fullName || params.customerName)}<br/>
              ${escapeHtml(addrText)}
            </div>
          </div>
        </div>
      </div>
    `;

    return deliverTransactionalEmail({
      to: params.to,
      subject: `Shipped: ${params.orderNumber} via ${params.courierName || "Courier"} — Trendy Turn`,
      html,
    });
  } catch (err) {
    return {
      sent: false,
      error: err instanceof Error ? err.message : "Resend error",
    };
  }
}
