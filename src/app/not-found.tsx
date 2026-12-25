import React from "react";
import Link from "next/link";
import { ArrowLeft, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <section className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center sm:px-6">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-crimson-800 text-white">
        <ShoppingBag className="h-7 w-7" />
      </div>
      <p className="mt-6 text-[11px] font-bold uppercase tracking-[0.22em] text-crimson-800">
        Error 404 · Page Not Found
      </p>
      <h1 className="mt-2 font-serif text-4xl font-semibold text-obsidian sm:text-5xl">
        This Page Took a Wrong Turn
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-plum-muted">
        The product or page you&apos;re looking for may have moved or sold out.
        Browse our latest daily finds and utility essentials below.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/shop">
          <Button variant="crimson" size="lg">
            Browse All Products
          </Button>
        </Link>
        <Link href="/">
          <Button variant="outline" size="lg">
            <ArrowLeft className="h-4 w-4" /> Back Home
          </Button>
        </Link>
      </div>
    </section>
  );
}
