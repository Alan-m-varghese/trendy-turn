import React from "react";
import type { Metadata } from "next";
import { AdminProvider } from "@/context/AdminContext";
import { AdminShell } from "@/components/admin/AdminShell";

export const metadata: Metadata = {
  title: "Admin Console | TRENDY TURN",
  description:
    "Merchant operations dashboard for Trendy Turn catalog, orders, coupons, and storefront banners.",
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AdminProvider>
      <AdminShell>{children}</AdminShell>
    </AdminProvider>
  );
}
