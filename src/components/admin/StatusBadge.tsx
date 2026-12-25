import React from "react";
import { cn } from "@/lib/utils";
import { OrderStatus, ProductPublishStatus } from "@/types/admin";

const orderTone: Record<OrderStatus, string> = {
  Pending: "bg-amber-50 text-amber-800 border-amber-200",
  Confirmed: "bg-sky-50 text-sky-800 border-sky-200",
  Shipped: "bg-indigo-50 text-indigo-800 border-indigo-200",
  Delivered: "bg-emerald-50 text-emerald-800 border-emerald-200",
  Cancelled: "bg-rose-50 text-rose-800 border-rose-200",
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold",
        orderTone[status]
      )}
    >
      {status}
    </span>
  );
}

export function ProductStatusBadge({
  status,
}: {
  status: ProductPublishStatus;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold capitalize",
        status === "active"
          ? "border-emerald-200 bg-emerald-50 text-emerald-800"
          : "border-slate-200 bg-slate-100 text-slate-600"
      )}
    >
      {status}
    </span>
  );
}
