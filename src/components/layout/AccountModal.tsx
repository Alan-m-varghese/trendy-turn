"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Heart, ShieldCheck, Trash2, User } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { useStore } from "@/context/StoreContext";
import { MOCK_PRODUCTS } from "@/data/mockProducts";
import { getCachedClientCatalog } from "@/lib/catalog-cache";
import { Product } from "@/types";
import { formatCurrency } from "@/lib/utils";

export function AccountModal() {
  const {
    isAccountOpen,
    closeAccount,
    wishlist,
    toggleWishlist,
    addToCart,
    openCart,
  } = useStore();
  const [catalog, setCatalog] = useState<Product[]>(MOCK_PRODUCTS);

  useEffect(() => {
    if (!isAccountOpen) return;
    let cancelled = false;
    getCachedClientCatalog().then((list) => {
      if (!cancelled && list.length > 0) {
        setCatalog(list);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [isAccountOpen]);

  const savedProducts = catalog.filter((p) => wishlist.includes(p.id));

  return (
    <Modal
      isOpen={isAccountOpen}
      onClose={closeAccount}
      title="Saved Wishlist & Account"
      maxWidthClass="max-w-xl"
    >
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between gap-4 rounded-2xl border border-sand-border bg-alabaster/70 p-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-crimson-800 text-white">
              <User className="h-5 w-5" />
            </div>
            <div>
              <p className="font-serif text-lg font-semibold text-obsidian">
                Trendy Turn Account
              </p>
              <p className="text-xs text-plum-muted">
                View your order history &amp; saved Indian delivery addresses
              </p>
            </div>
          </div>
          <Link href="/account" onClick={closeAccount}>
            <Button size="sm" variant="crimson">
              Account <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>

        <div>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-obsidian">
              <Heart className="h-3.5 w-3.5 text-crimson-800 fill-crimson-800" />
              Saved Wishlist ({savedProducts.length})
            </h3>
            {savedProducts.length > 0 && (
              <Link
                href="/shop"
                onClick={closeAccount}
                className="inline-flex items-center gap-1 text-xs font-semibold text-crimson-800 hover:underline"
              >
                Explore more <ArrowRight className="h-3 w-3" />
              </Link>
            )}
          </div>

          {savedProducts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-sand-border bg-alabaster/40 p-6 text-center">
              <p className="font-serif text-base text-obsidian">
                Your wishlist is empty
              </p>
              <p className="mt-1 text-xs text-plum-muted">
                Tap the heart icon on any piece to save it here.
              </p>
              <div className="mt-4 flex justify-center gap-2">
                <Link href="/shop" onClick={closeAccount}>
                  <Button size="sm" variant="crimson">
                    Discover Catalog
                  </Button>
                </Link>
                <Link href="/login" onClick={closeAccount}>
                  <Button size="sm" variant="outline">
                    <ShieldCheck className="h-3.5 w-3.5" /> Sign In
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            <div className="max-h-72 space-y-2.5 overflow-y-auto pr-1">
              {savedProducts.map((product) => (
                <div
                  key={product.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-sand-border bg-ivory p-2.5"
                >
                  <Link
                    href={`/product/${product.slug}`}
                    onClick={closeAccount}
                    className="flex min-w-0 flex-1 items-center gap-3"
                  >
                    <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded-lg bg-alabaster">
                      <Image
                        src={product.images[0]}
                        alt={product.name}
                        fill
                        sizes="56px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-serif text-sm font-semibold text-obsidian">
                        {product.name}
                      </p>
                      <p className="text-xs font-semibold text-crimson-800">
                        {formatCurrency(product.price)}
                      </p>
                    </div>
                  </Link>

                  <div className="flex items-center gap-1.5">
                    {product.inStock && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          const firstAvailable = product.variantMatrix.find(
                            (v) => v.stock > 0
                          );
                          const colorName =
                            firstAvailable?.color ??
                            product.colors[0]?.name ??
                            "Signature";
                          const sizeLabel =
                            firstAvailable?.size ??
                            product.sizes[0]?.label ??
                            "One Size";
                          const colorHex =
                            product.colors.find((c) => c.name === colorName)
                              ?.hex ?? "#7A0D09";

                          addToCart({
                            productId: product.id,
                            variantId: firstAvailable?.variantId,
                            slug: product.slug,
                            name: product.name,
                            image: product.images[0],
                            price: firstAvailable?.price ?? product.price,
                            color: colorName,
                            colorHex,
                            size: sizeLabel,
                            quantity: 1,
                          });
                          closeAccount();
                          openCart();
                        }}
                      >
                        Add
                      </Button>
                    )}
                    <button
                      type="button"
                      onClick={() => toggleWishlist(product.id)}
                      aria-label={`Remove ${product.name} from wishlist`}
                      className="flex h-8 w-8 items-center justify-center rounded-full text-plum-muted hover:bg-alabaster hover:text-crimson-800 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
