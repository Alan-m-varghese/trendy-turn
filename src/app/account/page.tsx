import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import {
  AccountDashboardClient,
  SavedAddress,
  UserOrderRow,
} from "@/components/account/AccountDashboardClient";
import { Button } from "@/components/ui/Button";

export const dynamic = "force-dynamic";

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  if (!isSupabaseConfigured()) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center sm:px-6">
        <div className="rounded-2xl border border-sand-border bg-white p-8">
          <h1 className="font-serif text-3xl font-semibold text-obsidian">
            Connect Supabase for Accounts
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-plum-muted">
            Add <code>NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
            <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to <code>.env.local</code>{" "}
            and run <code>supabase/schema.sql</code> to enable Email/Password
            authentication, order history, and saved addresses.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link href="/login">
              <Button variant="crimson" size="sm">
                View Sign In Page
              </Button>
            </Link>
            <Link href="/shop">
              <Button variant="outline" size="sm">
                Browse Catalog
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) redirect("/login");

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/account");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, phone, role, saved_addresses")
    .eq("id", user.id)
    .maybeSingle();

  const { data: orderRows } = await supabase
    .from("orders")
    .select(
      "id, order_number, created_at, total_amount, order_status, payment_status, tracking_courier, tracking_id, order_items (id, title, variant_name, quantity, unit_price)"
    )
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const orders: UserOrderRow[] = (orderRows ?? []).map((row) => ({
    id: row.id,
    order_number: row.order_number,
    created_at: row.created_at,
    total_amount: Number(row.total_amount),
    order_status: row.order_status,
    payment_status: row.payment_status,
    tracking_courier: row.tracking_courier,
    tracking_id: row.tracking_id,
    items: Array.isArray(row.order_items) ? row.order_items : [],
  }));

  const savedAddresses: SavedAddress[] = Array.isArray(profile?.saved_addresses)
    ? (profile.saved_addresses as SavedAddress[])
    : [];

  return (
    <AccountDashboardClient
      user={{
        id: user.id,
        email: user.email ?? "",
        fullName:
          profile?.full_name ??
          (user.user_metadata?.full_name as string | undefined) ??
          "",
        phone: profile?.phone ?? "",
        role: profile?.role === "admin" ? "admin" : "customer",
      }}
      initialAddresses={savedAddresses}
      orders={orders}
      adminNotice={error === "admin_required"}
    />
  );
}
