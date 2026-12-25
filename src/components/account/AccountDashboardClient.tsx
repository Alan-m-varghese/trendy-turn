"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LogOut,
  MapPin,
  Package,
  Plus,
  Shield,
  Trash2,
  Truck,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { formatCurrency } from "@/lib/utils";

export interface SavedAddress {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  addressLine: string;
  city: string;
  state: string;
  pinCode: string;
}

export interface UserOrderRow {
  id: string;
  order_number: string;
  created_at: string;
  total_amount: number;
  order_status: string;
  payment_status: string;
  tracking_courier: string | null;
  tracking_id: string | null;
  items: Array<{
    id: string;
    title: string;
    variant_name: string;
    quantity: number;
    unit_price: number;
  }>;
}

interface AccountDashboardClientProps {
  user: {
    id: string;
    email: string;
    fullName: string;
    phone: string;
    role: "customer" | "admin";
  };
  initialAddresses: SavedAddress[];
  orders: UserOrderRow[];
  adminNotice?: boolean;
}

export function AccountDashboardClient({
  user,
  initialAddresses,
  orders,
  adminNotice = false,
}: AccountDashboardClientProps) {
  const router = useRouter();
  const [addresses, setAddresses] = useState<SavedAddress[]>(initialAddresses);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [savingAddress, setSavingAddress] = useState(false);
  const [addressError, setAddressError] = useState<string | null>(null);

  const [form, setForm] = useState({
    label: "Home",
    fullName: user.fullName,
    phone: user.phone,
    addressLine: "",
    city: "",
    state: "Maharashtra",
    pinCode: "",
  });

  const handleSignOut = async () => {
    const supabase = createBrowserSupabaseClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    router.push("/");
    router.refresh();
  };

  const persistAddresses = async (next: SavedAddress[]) => {
    const supabase = createBrowserSupabaseClient();
    if (!supabase) return;
    setSavingAddress(true);
    setAddressError(null);
    const { error } = await supabase
      .from("profiles")
      .update({ saved_addresses: next })
      .eq("id", user.id);
    setSavingAddress(false);
    if (error) {
      setAddressError(error.message);
      return false;
    }
    setAddresses(next);
    return true;
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    const entry: SavedAddress = {
      id: `addr-${Date.now()}`,
      ...form,
    };
    const ok = await persistAddresses([entry, ...addresses]);
    if (ok) {
      setShowAddressForm(false);
      setForm((prev) => ({
        ...prev,
        addressLine: "",
        city: "",
        pinCode: "",
      }));
    }
  };

  const handleDeleteAddress = async (id: string) => {
    await persistAddresses(addresses.filter((a) => a.id !== id));
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      {adminNotice && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
          Your account has customer access. Only accounts with{" "}
          <code>profiles.role = &apos;admin&apos;</code> can enter <code>/admin</code>.
        </div>
      )}

      {/* Profile Header */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-sand-border bg-white p-6 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-crimson-800 text-white">
            <User className="h-6 w-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-serif text-2xl font-semibold text-obsidian sm:text-3xl">
                {user.fullName || "Trendy Turn Member"}
              </h1>
              {user.role === "admin" && (
                <span className="inline-flex items-center gap-1 rounded-full bg-crimson-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-crimson-800">
                  <Shield className="h-3 w-3" /> Admin
                </span>
              )}
            </div>
            <p className="text-xs text-plum-muted">
              {user.email} {user.phone ? `· ${user.phone}` : ""}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {user.role === "admin" && (
            <Link href="/admin">
              <Button variant="crimson" size="sm">
                Open Admin Console
              </Button>
            </Link>
          )}
          <Button variant="outline" size="sm" onClick={handleSignOut}>
            <LogOut className="h-3.5 w-3.5" /> Sign Out
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Order History */}
        <section className="space-y-4 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-serif text-2xl font-semibold text-obsidian">
              <Package className="h-5 w-5 text-crimson-800" />
              Order History ({orders.length})
            </h2>
            <Link
              href="/shop"
              className="text-xs font-semibold text-crimson-800 hover:underline"
            >
              Shop More
            </Link>
          </div>

          {orders.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-sand-border bg-alabaster/45 p-10 text-center">
              <p className="font-serif text-lg font-semibold text-obsidian">
                No orders placed yet
              </p>
              <p className="mt-1 text-xs text-plum-muted">
                Your prepaid orders and courier tracking details will appear
                here.
              </p>
              <div className="mt-5">
                <Link href="/shop">
                  <Button variant="crimson" size="sm">
                    Browse Catalog
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="rounded-2xl border border-sand-border bg-white p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sand-border pb-3">
                    <div>
                      <p className="font-mono text-sm font-bold text-obsidian">
                        {order.order_number}
                      </p>
                      <p className="text-[11px] text-plum-muted">
                        {new Date(order.created_at).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-alabaster px-3 py-1 text-[11px] font-semibold text-obsidian">
                        {order.order_status}
                      </span>
                      <span className="text-sm font-bold text-crimson-800">
                        {formatCurrency(Number(order.total_amount))}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1.5 text-xs text-plum-muted">
                    {order.items.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between"
                      >
                        <span>
                          {item.title} ({item.variant_name}) × {item.quantity}
                        </span>
                        <span className="font-medium text-obsidian">
                          {formatCurrency(
                            Number(item.unit_price) * item.quantity
                          )}
                        </span>
                      </div>
                    ))}
                  </div>

                  {order.tracking_id && (
                    <div className="flex items-center gap-2 rounded-xl bg-alabaster/70 px-3 py-2 text-xs text-obsidian">
                      <Truck className="h-3.5 w-3.5 text-crimson-800" />
                      <span>
                        {order.tracking_courier || "Courier"} · Tracking:{" "}
                        <strong className="font-mono">
                          {order.tracking_id}
                        </strong>
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Saved Addresses */}
        <section className="space-y-4 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-serif text-2xl font-semibold text-obsidian">
              <MapPin className="h-5 w-5 text-crimson-800" />
              Saved Addresses
            </h2>
            <button
              type="button"
              onClick={() => setShowAddressForm((v) => !v)}
              className="inline-flex items-center gap-1 rounded-full border border-sand-border bg-white px-3 py-1.5 text-xs font-semibold text-obsidian hover:border-crimson-800 hover:text-crimson-800 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" /> Add Address
            </button>
          </div>

          {addressError && (
            <p className="rounded-xl border border-crimson-800/25 bg-crimson-50 p-3 text-xs text-crimson-900">
              {addressError}
            </p>
          )}

          {showAddressForm && (
            <form
              onSubmit={handleAddAddress}
              className="space-y-3 rounded-2xl border border-sand-border bg-white p-4 text-xs"
            >
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="text"
                  required
                  value={form.label}
                  onChange={(e) => setForm({ ...form, label: e.target.value })}
                  placeholder="Label (Home / Office)"
                  className="rounded-xl border border-sand-border bg-alabaster/50 px-3 py-2 focus:border-crimson-800 focus:outline-none"
                />
                <input
                  type="text"
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+91 98201 45678"
                  className="rounded-xl border border-sand-border bg-alabaster/50 px-3 py-2 focus:border-crimson-800 focus:outline-none"
                />
              </div>
              <input
                type="text"
                required
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                placeholder="Recipient Full Name"
                className="w-full rounded-xl border border-sand-border bg-alabaster/50 px-3 py-2 focus:border-crimson-800 focus:outline-none"
              />
              <input
                type="text"
                required
                value={form.addressLine}
                onChange={(e) =>
                  setForm({ ...form, addressLine: e.target.value })
                }
                placeholder="Flat, Building & Street"
                className="w-full rounded-xl border border-sand-border bg-alabaster/50 px-3 py-2 focus:border-crimson-800 focus:outline-none"
              />
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="text"
                  required
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  placeholder="City"
                  className="rounded-xl border border-sand-border bg-alabaster/50 px-3 py-2 focus:border-crimson-800 focus:outline-none"
                />
                <input
                  type="text"
                  required
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                  placeholder="State"
                  className="rounded-xl border border-sand-border bg-alabaster/50 px-3 py-2 focus:border-crimson-800 focus:outline-none"
                />
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={form.pinCode}
                  onChange={(e) =>
                    setForm({ ...form, pinCode: e.target.value })
                  }
                  placeholder="PIN"
                  className="rounded-xl border border-sand-border bg-alabaster/50 px-3 py-2 focus:border-crimson-800 focus:outline-none"
                />
              </div>
              <Button
                type="submit"
                variant="crimson"
                size="sm"
                fullWidth
                isLoading={savingAddress}
              >
                Save Address
              </Button>
            </form>
          )}

          {addresses.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-sand-border bg-alabaster/45 p-8 text-center text-xs text-plum-muted">
              No saved addresses yet. Add one for faster prepaid checkout.
            </div>
          ) : (
            <div className="space-y-3">
              {addresses.map((addr) => (
                <div
                  key={addr.id}
                  className="flex items-start justify-between gap-3 rounded-2xl border border-sand-border bg-white p-4 text-xs"
                >
                  <div>
                    <span className="inline-block rounded bg-crimson-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-crimson-800">
                      {addr.label}
                    </span>
                    <p className="mt-1.5 font-semibold text-obsidian">
                      {addr.fullName} · {addr.phone}
                    </p>
                    <p className="mt-0.5 text-plum-muted">
                      {addr.addressLine}, {addr.city}, {addr.state} —{" "}
                      {addr.pinCode}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteAddress(addr.id)}
                    aria-label="Delete saved address"
                    className="rounded p-1 text-plum-muted hover:bg-alabaster hover:text-crimson-800 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
