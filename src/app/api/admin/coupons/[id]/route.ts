import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/supabase/auth-guard";
import { toggleCouponSchema } from "@/lib/security/schemas";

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
  const parsed = toggleCouponSchema.safeParse(rawBody);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid coupon update." },
      { status: 400 }
    );
  }

  const body = parsed.data;

  if (auth.mode === "mock" || !auth.adminClient) {
    return NextResponse.json({ ok: true, id, mode: "mock" });
  }

  const { error } = await auth.adminClient
    .from("coupons")
    .update({ is_active: body.active })
    .eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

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
    .from("coupons")
    .delete()
    .eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, id, mode: "supabase" });
}
