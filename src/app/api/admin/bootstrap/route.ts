import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/supabase/auth-guard";
import {
  INITIAL_ADMIN_COUPONS,
  INITIAL_ADMIN_ORDERS,
  INITIAL_ADMIN_PRODUCTS,
  INITIAL_HERO_BANNER,
} from "@/data/mockAdmin";
import {
  AdminCoupon,
  AdminOrder,
  AdminProduct,
  HeroBannerConfig,
  OrderStatus,
} from "@/types/admin";
import { ProductCategory } from "@/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdminSession();
  if (!auth.authorized) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  if (auth.mode === "mock" || !auth.adminClient) {
    return NextResponse.json({
      mode: "mock",
      products: INITIAL_ADMIN_PRODUCTS,
      orders: INITIAL_ADMIN_ORDERS,
      coupons: INITIAL_ADMIN_COUPONS,
      heroBanner: INITIAL_HERO_BANNER,
    });
  }

  const db = auth.adminClient;

  const [
    { data: productRows, error: prodErr },
    { data: orderRows, error: ordErr },
    { data: couponRows, error: cpnErr },
    { data: bannerRow },
  ] = await Promise.all([
    db
      .from("products")
      .select(
        "id, title, slug, description, base_price, compare_at_price, gst_percent, sku, tags, is_active, is_featured, images, created_at, categories (id, name), product_variants (id, name, sku, price, stock_quantity)"
      )
      .order("created_at", { ascending: false })
      .limit(200),
    db
      .from("orders")
      .select(
        "id, order_number, created_at, guest_email, shipping_address, subtotal, discount_amount, shipping_fee, total_amount, payment_status, order_status, razorpay_payment_id, tracking_courier, tracking_id, internal_note, order_items (id, product_id, title, variant_name, quantity, unit_price)"
      )
      .order("created_at", { ascending: false })
      .limit(50),
    db.from("coupons").select("*").order("created_at", { ascending: false }),
    db
      .from("store_settings")
      .select("value")
      .eq("key", "hero_banner")
      .maybeSingle(),
  ]);

  if (prodErr || ordErr || cpnErr) {
    return NextResponse.json(
      {
        error:
          prodErr?.message ??
          ordErr?.message ??
          cpnErr?.message ??
          "Failed to load admin data from Supabase",
      },
      { status: 500 }
    );
  }

  const products: AdminProduct[] = (productRows ?? []).map((row) => {
    const rawCat = row.categories as unknown as { name?: string } | null;
    const category = (rawCat?.name ?? "Tool & Utility") as ProductCategory;
    const rawVariants = Array.isArray(row.product_variants)
      ? row.product_variants
      : [];
    const images = Array.isArray(row.images)
      ? row.images.filter((i): i is string => typeof i === "string")
      : [];

    const colorVals = new Set<string>();
    const packVals = new Set<string>();
    const variants = rawVariants.map((v, idx) => {
      const [c, p] = String(v.name ?? "Standard / Single")
        .split("/")
        .map((s) => s.trim());
      const color = c || "Standard";
      const pack = p || v.name || "Single";
      colorVals.add(color);
      packVals.add(pack);
      return {
        id: v.id,
        options: { Color: color, Pack: pack },
        label: v.name,
        skuSuffix: v.sku.split("-").pop() ?? `V${idx + 1}`,
        priceOverride: v.price !== null ? Number(v.price) : undefined,
        stock: Number(v.stock_quantity),
      };
    });

    return {
      id: row.id,
      title: row.title,
      slug: row.slug,
      sku: row.sku ?? `TT-${row.slug.slice(0, 6).toUpperCase()}`,
      category,
      description: row.description ?? "",
      tags: Array.isArray(row.tags) ? row.tags : [],
      featured: Boolean(row.is_featured),
      status: row.is_active ? "active" : "draft",
      basePrice: Number(row.base_price),
      compareAtPrice: row.compare_at_price
        ? Number(row.compare_at_price)
        : undefined,
      gstPercent: Number(row.gst_percent ?? 18),
      images: images.length > 0 ? images : ["/images/brand-logo-emblem.jpg"],
      optionGroups: [
        { name: "Color", values: Array.from(colorVals) },
        { name: "Pack", values: Array.from(packVals) },
      ],
      variants,
      updatedAt: String(row.created_at).slice(0, 10),
    };
  });

  const orders: AdminOrder[] = (orderRows ?? []).map((row) => {
    const addr = (row.shipping_address ?? {}) as Record<string, string>;
    const rawItems = Array.isArray(row.order_items) ? row.order_items : [];
    const paymentRef = row.razorpay_payment_id ?? "PREPAID";

    return {
      id: row.id,
      orderNumber: row.order_number,
      createdAt: new Date(row.created_at).toLocaleString("en-IN", {
        dateStyle: "short",
        timeStyle: "short",
      }),
      customerName: addr.fullName ?? "Customer",
      customerEmail: row.guest_email ?? "",
      customerPhone: addr.phone ?? "",
      addressLine: [addr.address, addr.apartment].filter(Boolean).join(", "),
      city: addr.city ?? "",
      state: addr.state ?? "",
      pinCode: addr.postalCode ?? "",
      paymentMethod: paymentRef.toUpperCase().includes("CARD") ? "Card" : "UPI",
      paymentStatus: (row.payment_status ?? "pending") as AdminOrder["paymentStatus"],
      paymentRef,
      items: rawItems.map((it) => ({
        productId: it.product_id ?? "",
        title: it.title,
        variantLabel: it.variant_name,
        sku: "SKU",
        image: "/images/brand-logo-emblem.jpg",
        quantity: Number(it.quantity),
        unitPrice: Number(it.unit_price),
      })),
      subtotal: Number(row.subtotal),
      discount: Number(row.discount_amount ?? 0),
      shippingFee: Number(row.shipping_fee ?? 0),
      total: Number(row.total_amount),
      status: (row.order_status ?? "Pending") as OrderStatus,
      courierName: row.tracking_courier ?? "",
      trackingId: row.tracking_id ?? "",
      internalNote: row.internal_note ?? "",
    };
  });

  const coupons: AdminCoupon[] = (couponRows ?? []).map((c) => ({
    id: c.id,
    code: c.code,
    discountType: c.discount_type === "flat" ? "flat" : "percentage",
    discountValue: Number(c.discount_value),
    minOrderValue: Number(c.min_order_amount ?? 0),
    expiryDate: c.expires_at ? String(c.expires_at).slice(0, 10) : "2027-12-31",
    usageCount: Number(c.used_count ?? 0),
    active: Boolean(c.is_active),
  }));

  const heroBanner: HeroBannerConfig = bannerRow?.value
    ? { ...INITIAL_HERO_BANNER, ...(bannerRow.value as Partial<HeroBannerConfig>) }
    : INITIAL_HERO_BANNER;

  return NextResponse.json(
    {
      mode: "supabase",
      products,
      orders,
      coupons,
      heroBanner,
    },
    {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    }
  );
}
