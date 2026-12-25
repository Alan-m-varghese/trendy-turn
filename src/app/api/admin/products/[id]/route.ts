import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { requireAdminSession } from "@/lib/supabase/auth-guard";
import { updateProductSchema } from "@/lib/security/schemas";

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
  const parsed = updateProductSchema.safeParse(rawBody);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message ?? "Invalid product update.",
        issues: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const body = parsed.data;

  if (auth.mode === "mock" || !auth.adminClient) {
    return NextResponse.json({ ok: true, id, mode: "mock" });
  }

  const db = auth.adminClient;
  const updatePayload: Record<string, unknown> = {};

  if (body.title !== undefined) updatePayload.title = body.title;
  if (body.slug !== undefined) updatePayload.slug = body.slug;
  if (body.description !== undefined) updatePayload.description = body.description;
  if (body.basePrice !== undefined) updatePayload.base_price = body.basePrice;
  if (body.compareAtPrice !== undefined)
    updatePayload.compare_at_price = body.compareAtPrice ?? null;
  if (body.gstPercent !== undefined) updatePayload.gst_percent = body.gstPercent;
  if (body.sku !== undefined) updatePayload.sku = body.sku;
  if (body.tags !== undefined) updatePayload.tags = body.tags;
  if (body.featured !== undefined) updatePayload.is_featured = body.featured;
  if (body.status !== undefined)
    updatePayload.is_active = body.status === "active";
  if (body.images !== undefined) updatePayload.images = body.images;

  if (body.category !== undefined) {
    const { data: catRow } = await db
      .from("categories")
      .select("id")
      .eq("name", body.category)
      .maybeSingle();
    if (catRow?.id) updatePayload.category_id = catRow.id;
  }

  if (Object.keys(updatePayload).length > 0) {
    const { error } = await db
      .from("products")
      .update(updatePayload)
      .eq("id", id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
  }

  if (Array.isArray(body.variants)) {
    await db.from("product_variants").delete().eq("product_id", id);
    if (body.variants.length > 0) {
      const variantRows = body.variants.map((v, idx) => ({
        product_id: id,
        name: v.label,
        sku: `${body.sku ?? "TT"}-${v.skuSuffix || `V${idx + 1}`}`,
        price: v.priceOverride ?? null,
        stock_quantity: v.stock,
      }));
      const { error: varErr } = await db
        .from("product_variants")
        .insert(variantRows);
      if (varErr) {
        return NextResponse.json({ error: varErr.message }, { status: 500 });
      }
    }
  }

  if (body.slug) {
    revalidatePath(`/product/${body.slug}`);
  }

  revalidateTag("catalog");
  revalidateTag("products");
  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath("/api/products");
  revalidatePath("/sitemap.xml");

  return NextResponse.json({ ok: true, id, mode: "supabase" });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminSession();
  if (!auth.authorized) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await params;

  if (auth.mode === "mock" || !auth.adminClient) {
    return NextResponse.json({ ok: true, id, mode: "mock" });
  }

  const { error } = await auth.adminClient
    .from("products")
    .delete()
    .eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  revalidateTag("catalog");
  revalidateTag("products");
  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath("/api/products");
  revalidatePath("/sitemap.xml");

  return NextResponse.json({ ok: true, id, mode: "supabase" });
}
