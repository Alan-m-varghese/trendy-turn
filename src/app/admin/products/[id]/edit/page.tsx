"use client";

import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useAdmin } from "@/context/AdminContext";
import { ProductFormClient } from "@/components/admin/ProductFormClient";

export default function AdminEditProductPage() {
  const params = useParams<{ id: string }>();
  const { getProductById } = useAdmin();
  const product = getProductById(params.id);

  if (!product) {
    return (
      <div className="mx-auto max-w-xl rounded-xl border border-slate-200 bg-white p-10 text-center">
        <h1 className="text-lg font-bold text-obsidian">Product Not Found</h1>
        <p className="mt-1 text-xs text-slate-500">
          This item may have been removed from your local mock catalog.
        </p>
        <Link
          href="/admin/products"
          className="mt-5 inline-block rounded-lg bg-crimson-800 px-4 py-2 text-xs font-semibold text-white"
        >
          Back to Product Manager
        </Link>
      </div>
    );
  }

  return <ProductFormClient mode="edit" initialProduct={product} />;
}
