import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { requireAdminSession } from "@/lib/supabase/auth-guard";
import { heroBannerSchema } from "@/lib/security/schemas";
import { HeroBannerConfig } from "@/types/admin";

export async function PUT(request: Request) {
  const auth = await requireAdminSession();
  if (!auth.authorized) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const rawBody = await request.json().catch(() => null);
  const parsed = heroBannerSchema.safeParse(rawBody);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid banner payload." },
      { status: 400 }
    );
  }

  const payload: HeroBannerConfig = {
    ...parsed.data,
    updatedAt: new Date().toISOString().slice(0, 10),
  };

  if (auth.mode === "mock" || !auth.adminClient) {
    return NextResponse.json({ heroBanner: payload, mode: "mock" });
  }

  const { error } = await auth.adminClient.from("store_settings").upsert({
    key: "hero_banner",
    value: payload,
    updated_at: new Date().toISOString(),
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  revalidateTag("hero-banner");
  revalidateTag("catalog");
  revalidatePath("/");

  return NextResponse.json({ heroBanner: payload, mode: "supabase" });
}
