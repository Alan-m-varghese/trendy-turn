import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { requireAdminSession } from "@/lib/supabase/auth-guard";
import { createProductSchema } from "@/lib/security/schemas";

export async function POST(request: Request) {
  const auth = await requireAdminSession();
  if (!auth.authorized) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const rawBody = await request.json().catch(() => null);
  const parsed = createProductSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message ?? "Invalid product data.",
        issues: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const body = parsed.data;

  if (auth.mode === "mock" || !auth.adminClient) {
    return NextResponse.json({
      product: {
        ...body,
        id: `tt-prod-${Date.now()}`,
        updatedAt: new Date().toISOString().slice(0, 10),
      },
      mode: "mock",
    });
  }

  const db = auth.adminClient;

  const { data: catRow } = await db
    .from("categories")
    .select("id")
    .eq("name", body.category)
    .maybeSingle();

  const { data: created, error: prodErr } = await db
    .from("products")
    .insert({
      title: body.title,
      slug: body.slug,
      description: body.description,
      category_id: catRow?.id ?? null,
      base_price: body.basePrice,
      compare_at_price: body.compareAtPrice ?? null,
      gst_percent: body.gstPercent,
      sku: body.sku,
      tags: body.tags,
      is_active: body.status === "active",
      is_featured: body.featured,
      images: body.images,
    })
    .select("id, created_at")
    .single();

  if (prodErr || !created) {
    return NextResponse.json(
      { error: prodErr?.message ?? "Failed to insert product" },
      { status: 500 }
    );
  }

  if (body.variants.length > 0) {
    const variantRows = body.variants.map((v, idx) => ({
      product_id: created.id,
      name: v.label,
      sku: `${body.sku}-${v.skuSuffix || `V${idx + 1}`}`,
      price: v.priceOverride ?? null,
      stock_quantity: v.stock,
    }));
    await db.from("product_variants").insert(variantRows);
  }

  revalidateTag("catalog");
  revalidateTag("products");
  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath("/sitemap.xml");

  return NextResponse.json({
    product: {
      ...body,
      id: created.id,
      updatedAt: String(created.created_at).slice(0, 10),
    },
    mode: "supabase",
  });
}
