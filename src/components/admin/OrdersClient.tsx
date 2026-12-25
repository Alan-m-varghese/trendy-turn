"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import {
  Check,
  MapPin,
  Phone,
  RefreshCw,
  Save,
  Search,
  Truck,
  X,
} from "lucide-react";
import { useAdmin } from "@/context/AdminContext";
import { OrderStatusBadge } from "@/components/admin/StatusBadge";
import { AdminOrder, OrderStatus } from "@/types/admin";
import { cn, formatCurrency } from "@/lib/utils";

const ORDER_TABS: Array<"All" | OrderStatus> = [
  "All",
  "Pending",
  "Confirmed",
  "Shipped",
  "Delivered",
  "Cancelled",
];

const COURIER_PARTNERS = [
  "Delhivery",
  "Blue Dart",
  "DTDC",
  "Xpressbees",
  "Shadowfax",
  "India Post",
];

export function OrdersClient() {
  const searchParams = useSearchParams();
  const {
    orders,
    updateOrderFulfillment,
    refreshData,
    refreshing,
    showToast,
  } = useAdmin();

  const initialStatus = searchParams.get("status");
  const initialOrderId = searchParams.get("order");

  const [activeTab, setActiveTab] = useState<"All" | OrderStatus>(
    initialStatus && ORDER_TABS.includes(initialStatus as OrderStatus)
      ? (initialStatus as OrderStatus)
      : "All"
  );
  const [query, setQuery] = useState("");
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(
    initialOrderId
  );

  // Drawer editable fields
  const [editStatus, setEditStatus] = useState<OrderStatus>("Pending");
  const [editCourier, setEditCourier] = useState("");
  const [editTrackingId, setEditTrackingId] = useState("");
  const [editNote, setEditNote] = useState("");
  const [savedFlag, setSavedFlag] = useState(false);
  const [savingOrder, setSavingOrder] = useState(false);
  const [orderError, setOrderError] = useState<string | null>(null);

  const selectedOrder: AdminOrder | null = useMemo(
    () => orders.find((o) => o.id === selectedOrderId) ?? null,
    [orders, selectedOrderId]
  );

  useEffect(() => {
    if (!selectedOrder) return;
    setEditStatus(selectedOrder.status);
    setEditCourier(selectedOrder.courierName);
    setEditTrackingId(selectedOrder.trackingId);
    setEditNote(selectedOrder.internalNote);
    setSavedFlag(false);
  }, [selectedOrder]);

  const tabCounts = useMemo(() => {
    const counts: Record<string, number> = { All: orders.length };
    for (const st of ORDER_TABS.slice(1)) {
      counts[st] = orders.filter((o) => o.status === st).length;
    }
    return counts;
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter((ord) => {
      if (activeTab !== "All" && ord.status !== activeTab) return false;
      if (
        q &&
        !ord.orderNumber.toLowerCase().includes(q) &&
        !ord.customerName.toLowerCase().includes(q) &&
        !ord.customerPhone.toLowerCase().includes(q) &&
        !ord.city.toLowerCase().includes(q) &&
        !ord.pinCode.includes(q) &&
        !ord.trackingId.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [orders, activeTab, query]);

  const handleSaveFulfillment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;
    setSavingOrder(true);
    setOrderError(null);
    try {
      await updateOrderFulfillment(selectedOrder.id, {
        status: editStatus,
        courierName: editCourier.trim(),
        trackingId: editTrackingId.trim(),
        internalNote: editNote.trim(),
      });
      setSavedFlag(true);
      setTimeout(() => setSavedFlag(false), 2000);
      showToast({
        title: `Order ${selectedOrder.orderNumber} Updated`,
        description: `Status set to ${editStatus}${editTrackingId.trim() ? ` · Tracking ${editTrackingId.trim()}` : ""}.`,
      });
    } catch (err) {
      setOrderError(
        err instanceof Error ? err.message : "Failed to update order"
      );
    } finally {
      setSavingOrder(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-obsidian sm:text-2xl">
            Order Management
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            Review prepaid UPI &amp; Card orders, update dispatch status, and
            assign courier tracking IDs.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void refreshData()}
          disabled={refreshing}
          className="inline-flex items-center justify-center gap-1.5 self-start rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
        >
          <RefreshCw
            className={cn("h-3.5 w-3.5", refreshing && "animate-spin")}
          />
          {refreshing ? "Syncing..." : "Sync Orders"}
        </button>
      </div>

      {/* Filter Tabs & Search */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {ORDER_TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer",
                activeTab === tab
                  ? "bg-crimson-800 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200/70 hover:text-obsidian"
              )}
            >
              <span>{tab}</span>
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.2 text-[10px]",
                  activeTab === tab
                    ? "bg-white/20 text-white"
                    : "bg-white text-slate-500"
                )}
              >
                {tabCounts[tab] ?? 0}
              </span>
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search order #, customer, PIN, tracking..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-9 pr-3 text-xs text-obsidian placeholder:text-slate-400 focus:border-crimson-800 focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* Orders Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Items</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Courier &amp; Tracking</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-12 text-center text-xs text-slate-500"
                  >
                    No orders match this filter.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => (
                  <tr
                    key={order.id}
                    onClick={() => setSelectedOrderId(order.id)}
                    className="cursor-pointer transition hover:bg-slate-50/75"
                  >
                    <td className="px-4 py-3 font-mono font-semibold text-obsidian whitespace-nowrap">
                      {order.orderNumber}
                      <span className="block font-sans text-[10px] font-normal text-slate-400">
                        {order.createdAt}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-obsidian">
                        {order.customerName}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {order.city}, {order.state} · {order.pinCode}
                      </p>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-slate-600">
                      {order.items.reduce((sum, i) => sum + i.quantity, 0)} item
                      {order.items.reduce((sum, i) => sum + i.quantity, 0) === 1
                        ? ""
                        : "s"}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold text-slate-700">
                          {order.paymentMethod}
                        </span>
                        {order.paymentStatus && (
                          <span
                            className={cn(
                              "rounded px-1.5 py-0.5 text-[10px] font-semibold capitalize",
                              order.paymentStatus === "paid"
                                ? "bg-emerald-50 text-emerald-700"
                                : order.paymentStatus === "failed"
                                  ? "bg-rose-50 text-rose-700"
                                  : "bg-amber-50 text-amber-800"
                            )}
                          >
                            {order.paymentStatus === "pending"
                              ? "Unpaid"
                              : order.paymentStatus}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-semibold text-obsidian whitespace-nowrap">
                      {formatCurrency(order.total)}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {order.trackingId ? (
                        <div>
                          <p className="font-semibold text-slate-700">
                            {order.courierName || "Courier"}
                          </p>
                          <p className="font-mono text-[10px] text-slate-500">
                            {order.trackingId}
                          </p>
                        </div>
                      ) : (
                        <span className="text-[11px] text-slate-400">
                          Not assigned
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <OrderStatusBadge status={order.status} />
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedOrderId(order.id);
                        }}
                        className="rounded-md border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-crimson-800 hover:text-crimson-800 cursor-pointer"
                      >
                        Update
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Detail & Fulfillment Drawer */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex"
          role="dialog"
          aria-modal="true"
          aria-label={`Order ${selectedOrder.orderNumber} details`}
        >
          <div
            onClick={() => setSelectedOrderId(null)}
            className="fixed inset-0 bg-obsidian/45 backdrop-blur-xs"
          />

          <aside className="relative z-10 ml-auto flex h-full w-full max-w-lg flex-col border-l border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <div>
                <div className="flex items-center gap-2.5">
                  <h2 className="font-mono text-base font-bold text-obsidian">
                    {selectedOrder.orderNumber}
                  </h2>
                  <OrderStatusBadge status={selectedOrder.status} />
                </div>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  Placed {selectedOrder.createdAt} · {selectedOrder.paymentMethod}{" "}
                  ({selectedOrder.paymentRef})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrderId(null)}
                aria-label="Close order drawer"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-obsidian cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto p-6">
              {/* Customer & Address */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-xs">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Customer &amp; Delivery Address
                </p>
                <p className="mt-1.5 text-sm font-bold text-obsidian">
                  {selectedOrder.customerName}
                </p>
                <div className="mt-2 space-y-1 text-slate-600">
                  <p className="flex items-center gap-2">
                    <Phone className="h-3.5 w-3.5 text-crimson-800" />
                    {selectedOrder.customerPhone} · {selectedOrder.customerEmail}
                  </p>
                  <p className="flex items-start gap-2">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-crimson-800" />
                    <span>
                      {selectedOrder.addressLine}, {selectedOrder.city},{" "}
                      {selectedOrder.state} — {selectedOrder.pinCode}
                    </span>
                  </p>
                </div>
              </div>

              {/* Line Items */}
              <div>
                <p className="mb-2.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Order Items
                </p>
                <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                  {selectedOrder.items.map((item, idx) => (
                    <div
                      key={`${item.sku}-${idx}`}
                      className="flex items-center gap-3 p-3 text-xs"
                    >
                      <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
                        <Image
                          src={item.image}
                          alt={item.title}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold text-obsidian">
                          {item.title}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {item.variantLabel} · Qty {item.quantity}
                        </p>
                      </div>
                      <span className="font-semibold text-obsidian">
                        {formatCurrency(item.unitPrice * item.quantity)}
                      </span>
                    </div>
                  ))}
                  <div className="space-y-1 bg-slate-50/70 px-4 py-3 text-xs">
                    <div className="flex justify-between text-slate-500">
                      <span>Subtotal</span>
                      <span>{formatCurrency(selectedOrder.subtotal)}</span>
                    </div>
                    {selectedOrder.discount > 0 && (
                      <div className="flex justify-between text-emerald-700">
                        <span>Discount</span>
                        <span>-{formatCurrency(selectedOrder.discount)}</span>
                      </div>
                    )}
                    <div className="flex justify-between font-bold text-obsidian">
                      <span>Total Paid ({selectedOrder.paymentMethod})</span>
                      <span>{formatCurrency(selectedOrder.total)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Fulfillment Update Form */}
              <form
                onSubmit={handleSaveFulfillment}
                className="space-y-4 rounded-xl border border-slate-200 bg-white p-4"
              >
                <div className="flex items-center gap-2 border-b border-slate-100 pb-2.5">
                  <Truck className="h-4 w-4 text-crimson-800" />
                  <h3 className="text-xs font-bold uppercase tracking-wider text-obsidian">
                    Update Fulfillment &amp; Tracking
                  </h3>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Order Status
                  </label>
                  <select
                    value={editStatus}
                    onChange={(e) =>
                      setEditStatus(e.target.value as OrderStatus)
                    }
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-obsidian focus:border-crimson-800 focus:bg-white focus:outline-none"
                  >
                    {ORDER_TABS.slice(1).map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Courier Name
                    </label>
                    <input
                      type="text"
                      list="courier-partners"
                      value={editCourier}
                      onChange={(e) => setEditCourier(e.target.value)}
                      placeholder="e.g. Delhivery"
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-obsidian focus:border-crimson-800 focus:bg-white focus:outline-none"
                    />
                    <datalist id="courier-partners">
                      {COURIER_PARTNERS.map((partner) => (
                        <option key={partner} value={partner} />
                      ))}
                    </datalist>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Tracking ID / AWB
                    </label>
                    <input
                      type="text"
                      value={editTrackingId}
                      onChange={(e) =>
                        setEditTrackingId(e.target.value.toUpperCase())
                      }
                      placeholder="e.g. DLV992014518IN"
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-obsidian focus:border-crimson-800 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Internal Packing / Dispatch Note
                  </label>
                  <textarea
                    rows={2}
                    value={editNote}
                    onChange={(e) => setEditNote(e.target.value)}
                    placeholder="Add QC note or courier handoff details..."
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-xs text-obsidian focus:border-crimson-800 focus:bg-white focus:outline-none"
                  />
                </div>

                {orderError && (
                  <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
                    {orderError}
                  </p>
                )}

                <div className="flex items-center justify-between gap-3 pt-1">
                  {savedFlag ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                      <Check className="h-3.5 w-3.5" /> Fulfillment updated
                    </span>
                  ) : (
                    <span />
                  )}
                  <button
                    type="submit"
                    disabled={savingOrder}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-crimson-800 px-4 py-2 text-xs font-semibold text-white transition hover:bg-crimson-900 disabled:opacity-50 cursor-pointer"
                  >
                    <Save className="h-3.5 w-3.5" />{" "}
                    {savingOrder ? "Saving..." : "Save Fulfillment Update"}
                  </button>
                </div>
              </form>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
