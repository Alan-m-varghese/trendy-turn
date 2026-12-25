"use client";

import React from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center sm:px-6">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-crimson-100 text-crimson-800">
        <AlertTriangle className="h-6 w-6" />
      </div>
      <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.22em] text-crimson-800">
        Unexpected Storefront Error
      </p>
      <h1 className="mt-2 font-serif text-3xl font-semibold text-obsidian sm:text-4xl">
        Something Went Wrong
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-plum-muted">
        We couldn&apos;t complete that request right now. Please try refreshing
        this view or return to the storefront.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button type="button" variant="crimson" size="lg" onClick={reset}>
          <RotateCcw className="h-4 w-4" /> Try Again
        </Button>
        <Link href="/">
          <Button variant="outline" size="lg">
            Return Home
          </Button>
        </Link>
      </div>
    </section>
  );
}
