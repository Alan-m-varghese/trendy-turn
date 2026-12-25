"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  ChevronRight,
  ExternalLink,
  LayoutDashboard,
  Megaphone,
  Menu,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  RotateCcw,
  ShoppingCart,
  X,
} from "lucide-react";
import { TrendyTurnMark } from "@/components/brand/TrendyTurnLogo";
import { useAdmin } from "@/context/AdminContext";
import { cn } from "@/lib/utils";

const SEGMENT_LABELS: Record<string, string> = {
  admin: "Admin",
  products: "Products",
  new: "New Product",
  edit: "Edit Product",
  orders: "Orders",
  marketing: "Coupons & Banners",
};

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const {
    orders,
    refreshData,
    refreshing,
    dataMode,
    loading,
    error,
    toast,
    dismissToast,
  } = useAdmin();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const pendingOrdersCount = useMemo(
    () => orders.filter((o) => o.status === "Pending").length,
    [orders]
  );

  const navItems = [
    {
      label: "Overview",
      href: "/admin",
      icon: LayoutDashboard,
      exact: true,
    },
    {
      label: "Products",
      href: "/admin/products",
      icon: Package,
      exact: false,
    },
    {
      label: "Orders",
      href: "/admin/orders",
      icon: ShoppingCart,
      badge: pendingOrdersCount > 0 ? pendingOrdersCount : undefined,
      exact: false,
    },
    {
      label: "Coupons & Banners",
      href: "/admin/marketing",
      icon: Megaphone,
      exact: false,
    },
  ];

  const breadcrumbs = useMemo(() => {
    const parts = pathname.split("/").filter(Boolean);
    return parts.map((segment, index) => {
      const href = "/" + parts.slice(0, index + 1).join("/");
      const label =
        SEGMENT_LABELS[segment] ??
        (segment.startsWith("tt-") ? segment.toUpperCase() : segment);
      return { label, href, isLast: index === parts.length - 1 };
    });
  }, [pathname]);

  const SidebarContent = ({ isMobile = false }: { isMobile?: boolean }) => {
    const compact = collapsed && !isMobile;

    return (
      <div className="flex h-full flex-col bg-white border-r border-slate-200">
        {/* Brand Header */}
        <div
          className={cn(
            "flex h-14 items-center border-b border-slate-200 px-3.5",
            compact ? "justify-center" : "justify-between"
          )}
        >
          <Link
            href="/admin"
            onClick={() => isMobile && setMobileOpen(false)}
            className="flex items-center gap-2.5 overflow-hidden"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-crimson-800 text-white">
              <TrendyTurnMark className="h-5 w-5" />
            </div>
            {!compact && (
              <div className="leading-none">
                <p className="text-xs font-extrabold tracking-tight text-obsidian">
                  TRENDY <span className="text-crimson-800">TURN</span>
                </p>
                <p className="mt-0.5 text-[10px] font-medium text-slate-500">
                  Merchant Console
                </p>
              </div>
            )}
          </Link>
          {isMobile && (
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close sidebar"
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1 p-2.5">
          {!compact && (
            <p className="px-2.5 pb-1.5 pt-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Operations
            </p>
          )}
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => isMobile && setMobileOpen(false)}
                title={compact ? item.label : undefined}
                className={cn(
                  "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors",
                  compact && "justify-center px-2",
                  active
                    ? "bg-crimson-50 text-crimson-800 ring-1 ring-crimson-800/15"
                    : "text-slate-600 hover:bg-slate-100 hover:text-obsidian"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {!compact && (
                  <span className="flex-1 truncate">{item.label}</span>
                )}
                {!compact && item.badge !== undefined && (
                  <span className="rounded-full bg-crimson-800 px-1.5 py-0.5 text-[10px] font-bold text-white">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Bottom Actions */}
        <div className="space-y-1 border-t border-slate-200 p-2.5">
          <button
            type="button"
            onClick={() => void refreshData()}
            disabled={refreshing}
            title={compact ? "Sync Live Data" : undefined}
            className={cn(
              "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-500 transition hover:bg-slate-100 hover:text-obsidian disabled:opacity-50 cursor-pointer",
              compact && "justify-center px-2"
            )}
          >
            <RotateCcw
              className={cn("h-4 w-4 shrink-0", refreshing && "animate-spin")}
            />
            {!compact && (
              <span>
                {dataMode === "supabase" ? "Sync Live Data" : "Reset Mock Data"}
              </span>
            )}
          </button>

          <Link
            href="/"
            target="_blank"
            title={compact ? "View Storefront" : undefined}
            className={cn(
              "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 hover:text-crimson-800",
              compact && "justify-center px-2"
            )}
          >
            <ExternalLink className="h-4 w-4 shrink-0" />
            {!compact && <span>View Storefront</span>}
          </Link>
        </div>
      </div>
    );
  };

  return (
    <div className="flex min-h-screen bg-[#F6F7F9] text-obsidian">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={cn(
          "hidden shrink-0 transition-all duration-200 lg:block",
          collapsed ? "w-[68px]" : "w-60"
        )}
      >
        <div className="sticky top-0 h-screen">
          <SidebarContent />
        </div>
      </aside>

      {/* Mobile Slide-Over Sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 bg-obsidian/40 backdrop-blur-xs"
          />
          <aside className="relative z-10 h-full w-64 shadow-xl">
            <SidebarContent isMobile />
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Breadcrumb Bar */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-sm sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open admin menu"
              className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 lg:hidden cursor-pointer"
            >
              <Menu className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              aria-label="Toggle sidebar width"
              className="hidden rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-obsidian lg:flex cursor-pointer"
            >
              {collapsed ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </button>

            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-1.5 overflow-x-auto text-xs whitespace-nowrap"
            >
              {breadcrumbs.map((crumb, idx) => (
                <React.Fragment key={crumb.href}>
                  {idx > 0 && (
                    <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                  )}
                  {crumb.isLast ? (
                    <span className="font-semibold text-obsidian">
                      {crumb.label}
                    </span>
                  ) : (
                    <Link
                      href={crumb.href}
                      className="font-medium text-slate-500 hover:text-obsidian"
                    >
                      {crumb.label}
                    </Link>
                  )}
                </React.Fragment>
              ))}
            </nav>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            <span
              className={cn(
                "hidden items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold sm:inline-flex",
                dataMode === "supabase"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                  : "border-amber-200 bg-amber-50 text-amber-800"
              )}
            >
              <span
                className={cn(
                  "h-1.5 w-1.5 rounded-full",
                  dataMode === "supabase" ? "bg-emerald-600" : "bg-amber-600"
                )}
              />
              {dataMode === "supabase" ? "Supabase Live" : "Mock Fallback"}
            </span>

            <Link
              href="/admin/products/new"
              className="inline-flex items-center gap-1.5 rounded-lg bg-crimson-800 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-crimson-900"
            >
              <Plus className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Add Product</span>
            </Link>

            <div className="hidden items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 sm:flex">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-crimson-800 text-[10px] font-bold text-white">
                TT
              </span>
              <span className="text-[11px] font-semibold text-slate-700">
                Ops Admin
              </span>
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 p-4 sm:p-6">
          {error && (
            <div className="mx-auto mb-4 max-w-7xl rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800">
              {error}
            </div>
          )}
          {loading ? (
            <div className="mx-auto max-w-7xl rounded-xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-500">
              Syncing Trendy Turn console data...
            </div>
          ) : (
            children
          )}
        </main>
      </div>

      {/* Global Admin Confirmation Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 w-[calc(100vw-2.5rem)] max-w-sm rounded-xl border border-slate-200 bg-white p-4 shadow-xl ring-1 ring-black/5"
        >
          <div className="flex items-start gap-3">
            {toast.tone === "error" ? (
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
            ) : (
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
            )}
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-obsidian">{toast.title}</p>
              {toast.description && (
                <p className="mt-0.5 text-[11px] leading-relaxed text-slate-600">
                  {toast.description}
                </p>
              )}
              {toast.actionHref && (
                <Link
                  href={toast.actionHref}
                  target="_blank"
                  className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-crimson-800 hover:underline"
                >
                  {toast.actionLabel ?? "View"} <ExternalLink className="h-3 w-3" />
                </Link>
              )}
            </div>
            <button
              type="button"
              onClick={dismissToast}
              aria-label="Dismiss notification"
              className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-obsidian cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
