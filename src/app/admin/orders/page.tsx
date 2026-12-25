import React, { Suspense } from "react";
import { OrdersClient } from "@/components/admin/OrdersClient";

export default function AdminOrdersPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl rounded-xl border border-slate-200 bg-white p-8 text-xs text-slate-500">
          Loading orders...
        </div>
      }
    >
      <OrdersClient />
    </Suspense>
  );
}
