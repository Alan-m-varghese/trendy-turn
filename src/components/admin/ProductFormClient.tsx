"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight as ArrowRightIcon,
  Bold,
  CheckCircle2,
  ExternalLink,
  Heading2,
  ImagePlus,
  List,
  Plus,
  RefreshCw,
  Save,
  Star,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import { useAdmin } from "@/context/AdminContext";
import { CATEGORIES } from "@/data/mockProducts";
import { ProductCategory } from "@/types";
import {
  AdminProduct,
  AdminVariantOptionGroup,
  AdminVariantRow,
  ProductPublishStatus,
} from "@/types/admin";
import { cn, formatCurrency } from "@/lib/utils";

const PRESET_GALLERY_IMAGES = [
  { label: "Foam Sprayer", src: "/images/prod-foam-sprayer.jpg" },
  { label: "48V Washer Kit", src: "/images/prod-washer-kit.jpg" },
  { label: "Inflatable Sofa", src: "/images/prod-inflatable-sofa.jpg" },
  { label: "Flower Claw Clips", src: "/images/prod-flower-clips.jpg" },
  { label: "Arabic Dial Watch", src: "/images/prod-arabic-watch.jpg" },
];

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function generateCartesianVariants(
  groups: AdminVariantOptionGroup[],
  existing: AdminVariantRow[]
): AdminVariantRow[] {
  const validGroups = groups
    .map((g) => ({
      name: g.name.trim() || "Option",
      values: g.values.map((v) => v.trim()).filter(Boolean),
    }))
    .filter((g) => g.values.length > 0);

  if (validGroups.length === 0) return [];

  let combinations: Array<Record<string, string>> = [{}];
  for (const group of validGroups) {
    const next: Array<Record<string, string>> = [];
    for (const combo of combinations) {
      for (const val of group.values) {
        next.push({ ...combo, [group.name]: val });
      }
    }
    combinations = next;
  }

  return combinations.map((combo, idx) => {
    const label = Object.values(combo).join(" / ");
    const prev = existing.find((e) => e.label === label);
    return {
      id: prev?.id ?? `var-${Date.now()}-${idx}`,
      options: combo,
      label,
      skuSuffix: prev?.skuSuffix ?? `V${idx + 1}`,
      priceOverride: prev?.priceOverride,
      stock: prev?.stock ?? 10,
    };
  });
}

interface ProductFormClientProps {
  mode: "create" | "edit";
  initialProduct?: AdminProduct;
}

export function ProductFormClient({
  mode,
  initialProduct,
}: ProductFormClientProps) {
  const router = useRouter();
  const { addProduct, updateProduct, showToast } = useAdmin();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const descTextareaRef = useRef<HTMLTextAreaElement>(null);

  const [title, setTitle] = useState(initialProduct?.title ?? "");
  const [slug, setSlug] = useState(initialProduct?.slug ?? "");
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(
    mode === "edit"
  );
  const [description, setDescription] = useState(
    initialProduct?.description ?? ""
  );
  const [descTab, setDescTab] = useState<"write" | "preview">("write");
  const [category, setCategory] = useState<ProductCategory>(
    initialProduct?.category ?? "Tool & Utility"
  );
  const [tags, setTags] = useState<string[]>(initialProduct?.tags ?? []);
  const [tagInput, setTagInput] = useState("");
  const [featured, setFeatured] = useState(initialProduct?.featured ?? false);
  const [status, setStatus] = useState<ProductPublishStatus>(
    initialProduct?.status ?? "active"
  );

  // Pricing & Tax
  const [basePrice, setBasePrice] = useState<string>(
    initialProduct ? String(initialProduct.basePrice) : "499"
  );
  const [compareAtPrice, setCompareAtPrice] = useState<string>(
    initialProduct?.compareAtPrice ? String(initialProduct.compareAtPrice) : ""
  );
  const [gstPercent, setGstPercent] = useState<number>(
    initialProduct?.gstPercent ?? 18
  );
  const [sku, setSku] = useState(initialProduct?.sku ?? "");

  // Multi-Image Uploader
  const [images, setImages] = useState<string[]>(
    initialProduct?.images ?? ["/images/prod-foam-sprayer.jpg"]
  );
  const [dragActive, setDragActive] = useState(false);
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [draggedImageIdx, setDraggedImageIdx] = useState<number | null>(null);

  // Dynamic Variant Builder
  const [optionGroups, setOptionGroups] = useState<AdminVariantOptionGroup[]>(
    initialProduct?.optionGroups ?? [
      { name: "Color", values: ["Standard"] },
      { name: "Pack", values: ["Single Unit"] },
    ]
  );
  const [optionValueInputs, setOptionValueInputs] = useState<string[]>(
    (initialProduct?.optionGroups ?? [
      { name: "Color", values: ["Standard"] },
      { name: "Pack", values: ["Single Unit"] },
    ]).map((g) => g.values.join(", "))
  );
  const [variants, setVariants] = useState<AdminVariantRow[]>(
    initialProduct?.variants ?? [
      {
        id: "var-init-1",
        options: { Color: "Standard", Pack: "Single Unit" },
        label: "Standard / Single Unit",
        skuSuffix: "V1",
        stock: 20,
      },
    ]
  );

  const [confirmationModal, setConfirmationModal] = useState<{
    title: string;
    slug: string;
    action: "created" | "updated";
  } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const numericBase = Math.max(0, Number(basePrice) || 0);
  const numericCompare = Math.max(0, Number(compareAtPrice) || 0);
  const discountPercent =
    numericCompare > numericBase && numericCompare > 0
      ? Math.round(((numericCompare - numericBase) / numericCompare) * 100)
      : 0;
  const gstIncludedAmount = Math.round(
    (numericBase - numericBase / (1 + gstPercent / 100)) * 100
  ) / 100;

  const totalVariantStock = useMemo(
    () => variants.reduce((sum, v) => sum + (Number(v.stock) || 0), 0),
    [variants]
  );

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!slugManuallyEdited) {
      setSlug(slugify(val));
    }
  };

  const applyRichSnippet = (prefix: string, suffix = "") => {
    const el = descTextareaRef.current;
    if (!el) {
      setDescription((d) => `${d}${prefix}${suffix}`);
      return;
    }
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = description.slice(start, end) || "text";
    const next =
      description.slice(0, start) +
      prefix +
      selected +
      suffix +
      description.slice(end);
    setDescription(next);
  };

  const handleAddTag = () => {
    const clean = tagInput.trim().replace(/,$/, "");
    if (clean && !tags.includes(clean)) {
      setTags((prev) => [...prev, clean]);
    }
    setTagInput("");
  };

  const processFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploadError(null);
    setUploadingImage(true);

    for (const file of Array.from(files)) {
      if (!file.type.startsWith("image/")) continue;
      try {
        const body = new FormData();
        body.append("file", file);
        const res = await fetch("/api/upload", {
          method: "POST",
          body,
        });
        const data = (await res.json()) as { url?: string; error?: string };

        if (res.ok && data.url) {
          setImages((prev) => [...prev, data.url!]);
          continue;
        }

        // If Cloudinary env vars are missing, show exact message cleanly
        setUploadError(
          data.error ?? "Cloudinary upload failed. Check .env.local keys."
        );
      } catch {
        setUploadError("Network error uploading to Cloudinary.");
      }
    }

    setUploadingImage(false);
  };

  const handleDropFiles = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    processFiles(e.dataTransfer.files);
  };

  const moveImage = (from: number, to: number) => {
    if (to < 0 || to >= images.length) return;
    setImages((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(from, 1);
      copy.splice(to, 0, moved);
      return copy;
    });
  };

  const setAsPrimaryImage = (idx: number) => {
    if (idx === 0) return;
    moveImage(idx, 0);
  };

  const handleGenerateVariants = () => {
    const syncedGroups = optionGroups.map((g, idx) => ({
      name: g.name,
      values: (optionValueInputs[idx] ?? "")
        .split(",")
        .map((v) => v.trim())
        .filter(Boolean),
    }));
    setOptionGroups(syncedGroups);
    const nextVariants = generateCartesianVariants(syncedGroups, variants);
    setVariants(nextVariants);
  };

  const handleAddOptionGroup = () => {
    setOptionGroups((prev) => [
      ...prev,
      { name: `Option ${prev.length + 1}`, values: ["Default"] },
    ]);
    setOptionValueInputs((prev) => [...prev, "Default"]);
  };

  const handleRemoveOptionGroup = (idx: number) => {
    setOptionGroups((prev) => prev.filter((_, i) => i !== idx));
    setOptionValueInputs((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    setSubmitting(true);
    setSubmitError(null);

    const syncedGroups = optionGroups.map((g, idx) => ({
      name: g.name.trim() || `Option ${idx + 1}`,
      values: (optionValueInputs[idx] ?? "")
        .split(",")
        .map((v) => v.trim())
        .filter(Boolean),
    }));

    const payload: Omit<AdminProduct, "id" | "updatedAt"> = {
      title: title.trim(),
      slug: slug.trim() || slugify(title),
      sku:
        sku.trim() ||
        `TT-${slugify(title).slice(0, 6).toUpperCase() || "ITEM"}`,
      category,
      description,
      tags,
      featured,
      status,
      basePrice: numericBase,
      compareAtPrice: numericCompare > 0 ? numericCompare : undefined,
      gstPercent,
      images:
        images.length > 0 ? images : ["/images/brand-logo-emblem.jpg"],
      optionGroups: syncedGroups,
      variants,
    };

    try {
      if (mode === "edit" && initialProduct) {
        await updateProduct(initialProduct.id, payload);
        showToast({
          title: "Product Updated",
          description: `"${payload.title}" changes have been saved.`,
          actionHref: `/product/${payload.slug}`,
          actionLabel: "View in Storefront",
        });
        setConfirmationModal({
          title: payload.title,
          slug: payload.slug,
          action: "updated",
        });
        setTimeout(() => {
          router.push("/admin/products");
          router.refresh();
        }, 1200);
      } else {
        const created = await addProduct(payload);
        showToast({
          title: "Product Published",
          description: `"${created.title}" has been added to your catalog.`,
          actionHref: `/product/${created.slug}`,
          actionLabel: "View in Storefront",
        });
        setConfirmationModal({
          title: created.title,
          slug: created.slug,
          action: "created",
        });
        setTimeout(() => {
          router.push("/admin/products");
          router.refresh();
        }, 1200);
      }
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Failed to save product"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-6xl space-y-6 pb-16">
      {/* Sticky Action Bar */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/products"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-obsidian"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-obsidian sm:text-2xl">
              {mode === "create" ? "Add New Product" : initialProduct?.title}
            </h1>
            <p className="text-xs text-slate-500">
              {mode === "create"
                ? "Create a new item in the Trendy Turn catalog."
                : `Editing SKU ${initialProduct?.sku}`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/admin/products"
            className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting || uploadingImage}
            className="inline-flex items-center gap-1.5 rounded-lg bg-crimson-800 px-4 py-2 text-xs font-semibold text-white transition hover:bg-crimson-900 disabled:opacity-50 cursor-pointer"
          >
            <Save className="h-3.5 w-3.5" />
            {submitting
              ? "Saving..."
              : mode === "create"
                ? "Publish Product"
                : "Save Changes"}
          </button>
        </div>
      </div>

      {submitError && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800">
          {submitError}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left 8 Cols: Basic Info, Media, Variants */}
        <div className="space-y-6 lg:col-span-8">
          {/* 1. Basic Info */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
            <h2 className="border-b border-slate-100 pb-3 text-sm font-bold text-obsidian">
              1. Basic Information
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Product Title *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="e.g. Foam Spray Washer Bottle (2L)"
                  className="w-full rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm text-obsidian focus:border-crimson-800 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <div className="mb-1 flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-700">
                    URL Slug
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setSlug(slugify(title));
                      setSlugManuallyEdited(false);
                    }}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-crimson-800 hover:underline cursor-pointer"
                  >
                    <RefreshCw className="h-3 w-3" /> Auto-generate from title
                  </button>
                </div>
                <div className="flex items-center rounded-lg border border-slate-200 bg-slate-50/70 px-3 focus-within:border-crimson-800 focus-within:bg-white">
                  <span className="text-xs text-slate-400">/product/</span>
                  <input
                    type="text"
                    required
                    value={slug}
                    onChange={(e) => {
                      setSlugManuallyEdited(true);
                      setSlug(slugify(e.target.value));
                    }}
                    placeholder="foam-spray-washer-bottle"
                    className="w-full bg-transparent py-2 pl-1 font-mono text-xs text-obsidian focus:outline-none"
                  />
                </div>
              </div>

              {/* Rich Description */}
              <div className="sm:col-span-2">
                <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs font-semibold text-slate-700">
                    Rich Description
                  </label>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => applyRichSnippet("**", "**")}
                      title="Bold"
                      className="rounded border border-slate-200 p-1 text-slate-600 hover:bg-slate-100 cursor-pointer"
                    >
                      <Bold className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => applyRichSnippet("\n## ")}
                      title="Subheading"
                      className="rounded border border-slate-200 p-1 text-slate-600 hover:bg-slate-100 cursor-pointer"
                    >
                      <Heading2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => applyRichSnippet("\n- ")}
                      title="Bullet list"
                      className="rounded border border-slate-200 p-1 text-slate-600 hover:bg-slate-100 cursor-pointer"
                    >
                      <List className="h-3.5 w-3.5" />
                    </button>
                    <div className="ml-2 inline-flex rounded-md border border-slate-200 bg-slate-50 p-0.5 text-[11px]">
                      <button
                        type="button"
                        onClick={() => setDescTab("write")}
                        className={cn(
                          "rounded px-2 py-0.5 font-semibold cursor-pointer",
                          descTab === "write"
                            ? "bg-white text-obsidian shadow-2xs"
                            : "text-slate-500"
                        )}
                      >
                        Write
                      </button>
                      <button
                        type="button"
                        onClick={() => setDescTab("preview")}
                        className={cn(
                          "rounded px-2 py-0.5 font-semibold cursor-pointer",
                          descTab === "preview"
                            ? "bg-white text-obsidian shadow-2xs"
                            : "text-slate-500"
                        )}
                      >
                        Preview
                      </button>
                    </div>
                  </div>
                </div>

                {descTab === "write" ? (
                  <textarea
                    ref={descTextareaRef}
                    rows={5}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe key specs, dimensions, usage, and what is included in the box..."
                    className="w-full rounded-lg border border-slate-200 bg-slate-50/70 p-3 text-xs leading-relaxed text-obsidian focus:border-crimson-800 focus:bg-white focus:outline-none"
                  />
                ) : (
                  <div className="min-h-32 whitespace-pre-line rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs leading-relaxed text-slate-700">
                    {description || "Nothing to preview yet."}
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* 2. Multi-Image Drag-and-Drop Uploader UI */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-sm font-bold text-obsidian">
                  2. Product Media Gallery
                </h2>
                <p className="text-[11px] text-slate-500">
                  Drag &amp; drop photos, reorder thumbnails, or assign the
                  primary cover image.
                </p>
              </div>
              <span className="text-xs font-semibold text-slate-500">
                {images.length} image{images.length === 1 ? "" : "s"}
              </span>
            </div>

            {/* Dropzone */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={handleDropFiles}
              onClick={() => fileInputRef.current?.click()}
              className={cn(
                "flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center transition",
                dragActive
                  ? "border-crimson-800 bg-crimson-50/60"
                  : "border-slate-200 bg-slate-50/70 hover:border-crimson-800/50"
              )}
            >
              <UploadCloud className="h-7 w-7 text-crimson-800" />
              <p className="mt-2 text-xs font-semibold text-obsidian">
                {uploadingImage
                  ? "Uploading directly to Cloudinary..."
                  : "Drop product images here, or click to upload via Cloudinary"}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-400">
                Signed server upload · PNG, JPG, WebP up to 10MB
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => void processFiles(e.target.files)}
                className="hidden"
              />
            </div>

            {uploadError && (
              <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
                {uploadError}
              </p>
            )}

            {/* Quick URL / Preset Picker */}
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                value={imageUrlInput}
                onChange={(e) => setImageUrlInput(e.target.value)}
                placeholder="Or paste image path/URL (e.g. /images/prod-foam-sprayer.jpg)"
                className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-obsidian focus:border-crimson-800 focus:bg-white focus:outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  const clean = imageUrlInput.trim();
                  if (clean) {
                    setImages((prev) => [...prev, clean]);
                    setImageUrlInput("");
                  }
                }}
                className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-crimson-800 hover:text-crimson-800 cursor-pointer"
              >
                <ImagePlus className="h-3.5 w-3.5" /> Add URL
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Quick Add Store Asset:
              </span>
              {PRESET_GALLERY_IMAGES.map((preset) => (
                <button
                  key={preset.src}
                  type="button"
                  onClick={() =>
                    setImages((prev) =>
                      prev.includes(preset.src) ? prev : [...prev, preset.src]
                    )
                  }
                  className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600 hover:border-crimson-800 hover:text-crimson-800 cursor-pointer"
                >
                  + {preset.label}
                </button>
              ))}
            </div>

            {/* Uploaded Gallery Grid */}
            {images.length > 0 && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {images.map((src, idx) => (
                  <div
                    key={`${src.slice(0, 40)}-${idx}`}
                    draggable
                    onDragStart={() => setDraggedImageIdx(idx)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => {
                      if (
                        draggedImageIdx !== null &&
                        draggedImageIdx !== idx
                      ) {
                        moveImage(draggedImageIdx, idx);
                      }
                      setDraggedImageIdx(null);
                    }}
                    className={cn(
                      "group relative overflow-hidden rounded-xl border bg-slate-50",
                      idx === 0
                        ? "border-crimson-800 ring-1 ring-crimson-800/30"
                        : "border-slate-200"
                    )}
                  >
                    <div className="relative aspect-square w-full">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={src}
                        alt={`Product media ${idx + 1}`}
                        className="h-full w-full object-cover"
                      />
                    </div>

                    {idx === 0 && (
                      <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded bg-crimson-800 px-1.5 py-0.5 text-[10px] font-bold text-white">
                        <Star className="h-2.5 w-2.5 fill-current" /> Primary
                      </span>
                    )}

                    <div className="flex items-center justify-between border-t border-slate-200 bg-white px-2 py-1.5">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveImage(idx, idx - 1)}
                          aria-label="Move image left"
                          className="rounded p-0.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowLeft className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === images.length - 1}
                          onClick={() => moveImage(idx, idx + 1)}
                          aria-label="Move image right"
                          className="rounded p-0.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowRightIcon className="h-3 w-3" />
                        </button>
                        {idx !== 0 && (
                          <button
                            type="button"
                            onClick={() => setAsPrimaryImage(idx)}
                            className="ml-1 text-[10px] font-semibold text-crimson-800 hover:underline cursor-pointer"
                          >
                            Set Primary
                          </button>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setImages((prev) => prev.filter((_, i) => i !== idx))
                        }
                        aria-label="Remove image"
                        className="rounded p-0.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* 3. Dynamic Variant Builder */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-sm font-bold text-obsidian">
                  3. Dynamic Variant Builder
                </h2>
                <p className="text-[11px] text-slate-500">
                  Define options (Size / Color / Pack) and generate SKU rows
                  with individual price overrides and stock.
                </p>
              </div>
              <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-obsidian">
                Total Stock: {totalVariantStock}
              </span>
            </div>

            {/* Option Groups */}
            <div className="space-y-3">
              {optionGroups.map((group, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-1 gap-2.5 rounded-lg border border-slate-200 bg-slate-50/70 p-3 sm:grid-cols-12 sm:items-end"
                >
                  <div className="sm:col-span-4">
                    <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                      Option Name
                    </label>
                    <input
                      type="text"
                      value={group.name}
                      onChange={(e) => {
                        const val = e.target.value;
                        setOptionGroups((prev) =>
                          prev.map((g, i) =>
                            i === idx ? { ...g, name: val } : g
                          )
                        );
                      }}
                      placeholder="e.g. Color or Pack"
                      className="w-full rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-obsidian focus:border-crimson-800 focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-7">
                    <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                      Values (comma-separated)
                    </label>
                    <input
                      type="text"
                      value={optionValueInputs[idx] ?? ""}
                      onChange={(e) => {
                        const val = e.target.value;
                        setOptionValueInputs((prev) =>
                          prev.map((item, i) => (i === idx ? val : item))
                        );
                      }}
                      placeholder="e.g. Oxblood Red, Slate Navy"
                      className="w-full rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-obsidian focus:border-crimson-800 focus:outline-none"
                    />
                  </div>
                  <div className="flex justify-end sm:col-span-1">
                    <button
                      type="button"
                      onClick={() => handleRemoveOptionGroup(idx)}
                      aria-label="Remove option group"
                      className="rounded-md p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}

              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={handleAddOptionGroup}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-crimson-800 hover:text-crimson-800 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Option Dimension
                </button>

                <button
                  type="button"
                  onClick={handleGenerateVariants}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-obsidian px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-crimson-800 cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" /> Generate Variant Rows
                </button>
              </div>
            </div>

            {/* Variant Matrix Table */}
            {variants.length > 0 && (
              <div className="overflow-x-auto rounded-lg border border-slate-200">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-3 py-2">Variant</th>
                      <th className="px-3 py-2">SKU Suffix</th>
                      <th className="px-3 py-2">Price Override (₹)</th>
                      <th className="px-3 py-2">Stock Count</th>
                      <th className="px-3 py-2 text-right">Remove</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {variants.map((variant, vIdx) => (
                      <tr key={variant.id}>
                        <td className="px-3 py-2 font-semibold text-obsidian">
                          {variant.label}
                        </td>
                        <td className="px-3 py-2">
                          <input
                            type="text"
                            value={variant.skuSuffix}
                            onChange={(e) =>
                              setVariants((prev) =>
                                prev.map((v, i) =>
                                  i === vIdx
                                    ? { ...v, skuSuffix: e.target.value }
                                    : v
                                )
                              )
                            }
                            className="w-20 rounded border border-slate-200 px-2 py-1 font-mono text-xs focus:border-crimson-800 focus:outline-none"
                          />
                        </td>
                        <td className="px-3 py-2">
                          <input
                            type="number"
                            min={0}
                            value={variant.priceOverride ?? ""}
                            placeholder={String(numericBase)}
                            onChange={(e) => {
                              const raw = e.target.value;
                              setVariants((prev) =>
                                prev.map((v, i) =>
                                  i === vIdx
                                    ? {
                                        ...v,
                                        priceOverride:
                                          raw === "" ? undefined : Number(raw),
                                      }
                                    : v
                                )
                              )
                            }}
                            className="w-28 rounded border border-slate-200 px-2 py-1 text-xs focus:border-crimson-800 focus:outline-none"
                          />
                        </td>
                        <td className="px-3 py-2">
                          <input
                            type="number"
                            min={0}
                            value={variant.stock}
                            onChange={(e) =>
                              setVariants((prev) =>
                                prev.map((v, i) =>
                                  i === vIdx
                                    ? {
                                        ...v,
                                        stock: Math.max(
                                          0,
                                          Number(e.target.value) || 0
                                        ),
                                      }
                                    : v
                                )
                              )
                            }
                            className="w-24 rounded border border-slate-200 px-2 py-1 text-xs font-semibold focus:border-crimson-800 focus:outline-none"
                          />
                        </td>
                        <td className="px-3 py-2 text-right">
                          <button
                            type="button"
                            onClick={() =>
                              setVariants((prev) =>
                                prev.filter((_, i) => i !== vIdx)
                              )
                            }
                            aria-label={`Remove variant ${variant.label}`}
                            className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>

        {/* Right 4 Cols: Organization, Visibility, Pricing & Tax */}
        <div className="space-y-6 lg:col-span-4">
          {/* Status & Featured */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
            <h2 className="border-b border-slate-100 pb-3 text-sm font-bold text-obsidian">
              Organization &amp; Visibility
            </h2>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Publish Status
              </label>
              <select
                value={status}
                onChange={(e) =>
                  setStatus(e.target.value as ProductPublishStatus)
                }
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-obsidian focus:border-crimson-800 focus:bg-white focus:outline-none"
              >
                <option value="active">Active (Live in Storefront)</option>
                <option value="draft">Draft (Hidden)</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Category *
              </label>
              <select
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as ProductCategory)
                }
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-obsidian focus:border-crimson-800 focus:bg-white focus:outline-none"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <label className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2.5">
              <div>
                <p className="text-xs font-semibold text-obsidian">
                  Featured Best Seller
                </p>
                <p className="text-[10px] text-slate-500">
                  Also pin in Trending Best Sellers (all active items show in
                  New Arrivals)
                </p>
              </div>
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="h-4 w-4 accent-crimson-800 cursor-pointer"
              />
            </label>

            {/* Tags */}
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Product Tags
              </label>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === ",") {
                      e.preventDefault();
                      handleAddTag();
                    }
                  }}
                  placeholder="Add tag & press Enter"
                  className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-obsidian focus:border-crimson-800 focus:bg-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddTag}
                  className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Add
                </button>
              </div>
              {tags.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 rounded-md bg-crimson-50 px-2 py-0.5 text-[11px] font-medium text-crimson-900"
                    >
                      {tag}
                      <button
                        type="button"
                        onClick={() =>
                          setTags((prev) => prev.filter((t) => t !== tag))
                        }
                        aria-label={`Remove tag ${tag}`}
                        className="text-crimson-800/70 hover:text-crimson-950 cursor-pointer"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* Pricing & Tax */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
            <h2 className="border-b border-slate-100 pb-3 text-sm font-bold text-obsidian">
              Pricing &amp; GST Tax
            </h2>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Base Selling Price (₹) *
              </label>
              <input
                type="number"
                required
                min={1}
                value={basePrice}
                onChange={(e) => setBasePrice(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-obsidian focus:border-crimson-800 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700">
                  Compare-at / MRP Price (₹)
                </label>
                {discountPercent > 0 && (
                  <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
                    {discountPercent}% OFF
                  </span>
                )}
              </div>
              <input
                type="number"
                min={0}
                value={compareAtPrice}
                onChange={(e) => setCompareAtPrice(e.target.value)}
                placeholder="Optional MRP"
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-obsidian focus:border-crimson-800 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                GST Slab (%)
              </label>
              <select
                value={gstPercent}
                onChange={(e) => setGstPercent(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-obsidian focus:border-crimson-800 focus:bg-white focus:outline-none"
              >
                <option value={0}>0% (Exempt)</option>
                <option value={5}>5% GST</option>
                <option value={12}>12% GST</option>
                <option value={18}>18% GST</option>
                <option value={28}>28% GST</option>
              </select>
              <p className="mt-1.5 text-[11px] text-slate-500">
                Includes approx.{" "}
                <strong className="text-obsidian">
                  {formatCurrency(gstIncludedAmount)}
                </strong>{" "}
                GST within selling price.
              </p>
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700">
                  Master SKU
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setSku(
                      `TT-${(slugify(title).slice(0, 6) || "PROD").toUpperCase()}-01`
                    )
                  }
                  className="text-[11px] font-semibold text-crimson-800 hover:underline cursor-pointer"
                >
                  Auto-SKU
                </button>
              </div>
              <input
                type="text"
                value={sku}
                onChange={(e) => setSku(e.target.value.toUpperCase())}
                placeholder="TT-FOAM-2L-01"
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-obsidian focus:border-crimson-800 focus:bg-white focus:outline-none"
              />
            </div>
          </section>
        </div>
      </div>

      {/* Save Confirmation Popup Modal */}
      {confirmationModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-2xl">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-lg font-bold text-obsidian">
              {confirmationModal.action === "created"
                ? "Product Published!"
                : "Product Updated!"}
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              <strong>{confirmationModal.title}</strong> has been saved to your
              catalog. Redirecting you to the product list...
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  router.push("/admin/products");
                  router.refresh();
                }}
                className="rounded-lg bg-crimson-800 px-4 py-2 text-xs font-semibold text-white hover:bg-crimson-900 cursor-pointer"
              >
                Go to Product List
              </button>
              <Link
                href={`/product/${confirmationModal.slug}`}
                target="_blank"
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                View Live <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </form>
  );
}
