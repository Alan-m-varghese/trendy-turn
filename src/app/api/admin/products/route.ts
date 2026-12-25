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
    const isDuplicateSlug =
      prodErr?.code === "23505" || prodErr?.message?.includes("products_slug");
    return NextResponse.json(
      {
        error: isDuplicateSlug
          ? "A product with this URL slug already exists. Change the URL slug and try again."
          : (prodErr?.message ?? "Failed to insert product"),
      },
      { status: isDuplicateSlug ? 409 : 500 }
    );
  }

  let savedVariants = body.variants;
  if (body.variants.length > 0) {
    const variantRows = body.variants.map((v, idx) => ({
      product_id: created.id,
      name: v.label,
      sku: `${body.sku}-${v.skuSuffix || `V${idx + 1}`}`,
      price: v.priceOverride ?? null,
      stock_quantity: v.stock,
    }));
    const { data: insertedVariants, error: varErr } = await db
      .from("product_variants")
      .insert(variantRows)
      .select("id, name, sku, price, stock_quantity");

    if (varErr) {
      return NextResponse.json(
        { error: `Product created, but variants failed: ${varErr.message}` },
        { status: 500 }
      );
    }

    if (Array.isArray(insertedVariants)) {
      savedVariants = body.variants.map((v, idx) => ({
        ...v,
        id: insertedVariants[idx]?.id ?? v.id,
      }));
    }
  }

  revalidateTag("catalog");
  revalidateTag("products");
  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath(`/product/${body.slug}`);
  revalidatePath("/api/products");
  revalidatePath("/sitemap.xml");

  return NextResponse.json({
    product: {
      ...body,
      variants: savedVariants,
      id: created.id,
      updatedAt: String(created.created_at).slice(0, 10),
    },
    mode: "supabase",
  });
}
