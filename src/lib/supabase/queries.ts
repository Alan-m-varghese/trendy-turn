import { unstable_cache } from "next/cache";
import {
  COLLECTIONS,
  MOCK_PRODUCTS,
  getProductBySlug as getMockProductBySlug,
} from "@/data/mockProducts";
import { INITIAL_HERO_BANNER } from "@/data/mockAdmin";
import { createPublicSupabaseClient } from "@/lib/supabase/public";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { optimizeImageUrl } from "@/lib/utils";
import {
  Collection,
  CollectionSlug,
  Product,
  ProductCategory,
  ProductVariantStock,
} from "@/types";
import { HeroBannerConfig } from "@/types/admin";

interface SupabaseProductRow {
  id: string;
  title: string;
  slug: string;
  description?: string | null;
  category_id?: string | null;
  base_price: number;
  compare_at_price: number | null;
  gst_percent: number;
  tags: string[] | null;
  is_active: boolean;
  is_featured: boolean;
  images: unknown;
  created_at: string;
  categories: {
    id?: string;
    name: string;
    slug: string;
  } | null;
  product_variants: Array<{
    id: string;
    name: string;
    sku?: string;
    price: number | null;
    stock_quantity: number;
  }>;
}

const CATEGORY_TO_COLLECTION: Record<string, CollectionSlug> = {
  "Home & Living": "viral-daily-finds",
  "Tool & Utility": "auto-home-care",
  "Hair & Style": "accessories-watches",
};

function mapSupabaseProduct(
  row: SupabaseProductRow,
  imageWidth = 800
): Product {
  const categoryName = (row.categories?.name ??
    "Tool & Utility") as ProductCategory;
  const rawImages = Array.isArray(row.images)
    ? row.images.filter((v): v is string => typeof v === "string")
    : [];
  const images = (
    rawImages.length > 0 ? rawImages : ["/images/brand-logo-emblem.jpg"]
  ).map((img) => optimizeImageUrl(img, imageWidth));

  const variants = Array.isArray(row.product_variants)
    ? row.product_variants
    : [];

  const colorSet = new Map<string, boolean>();
  const sizeSet = new Map<string, boolean>();
  const variantMatrix: ProductVariantStock[] = variants.map((v) => {
    const [rawColor, rawSize] = v.name.split("/").map((s) => s.trim());
    const color = rawColor || "Standard";
    const size = rawSize || v.name || "Standard";
    const available = v.stock_quantity > 0;
    colorSet.set(color, (colorSet.get(color) ?? false) || available);
    sizeSet.set(size, (sizeSet.get(size) ?? false) || available);
    return {
      variantId: v.id,
      color,
      size,
      price: v.price !== null ? Number(v.price) : Number(row.base_price),
      stock: v.stock_quantity,
    };
  });

  if (variantMatrix.length === 0) {
    colorSet.set("Standard", true);
    sizeSet.set("Single Unit", true);
    variantMatrix.push({ color: "Standard", size: "Single Unit", stock: 10 });
  }

  const totalStock = variantMatrix.reduce((sum, v) => sum + v.stock, 0);
  const tags = Array.isArray(row.tags) ? row.tags : [];

  const isRecentlyAdded =
    Date.now() - new Date(row.created_at).getTime() <= 14 * 24 * 60 * 60 * 1000;
  const isNewProduct = tags.includes("New Arrival") || isRecentlyAdded;

  return {
    id: row.id,
    slug: row.slug,
    name: row.title,
    subtitle: `${categoryName} · Ready to Ship`,
    category: categoryName,
    collection: CATEGORY_TO_COLLECTION[categoryName] ?? "viral-daily-finds",
    price: Number(row.base_price),
    compareAtPrice: row.compare_at_price
      ? Number(row.compare_at_price)
      : undefined,
    badge: row.is_featured
      ? "Best Seller"
      : tags.includes("Free Shipping")
        ? "Free Shipping"
        : isNewProduct
          ? "New Arrival"
          : undefined,
    rating: 4.9,
    reviewCount: 48,
    inStock: row.is_active && totalStock > 0,
    isBestSeller: row.is_featured,
    isNew: isNewProduct,
    popularityScore: row.is_featured ? 95 : 85,
    createdAt: row.created_at,
    images,
    colors: Array.from(colorSet.entries()).map(([name, inStock]) => ({
      name,
      hex:
        name.toLowerCase().includes("crimson") ||
        name.toLowerCase().includes("red")
          ? "#7A0D09"
          : name.toLowerCase().includes("navy")
            ? "#28394F"
            : name.toLowerCase().includes("aqua")
              ? "#4DB6AC"
              : "#1F1F21",
      inStock,
    })),
    sizes: Array.from(sizeSet.entries()).map(([label, inStock]) => ({
      label,
      inStock,
    })),
    variantMatrix,
    description: row.description ?? `${row.title} — ${categoryName}`,
    editorialNote:
      "Quality-checked prior to dispatch with secure pan-India courier delivery.",
    details: [
      `Category: ${categoryName}`,
      `GST Included (${row.gst_percent}%)`,
      "Prepaid UPI & Card checkout supported across India",
    ],
    materialsAndCare: ["Store in a cool, dry place when not in use."],
    shippingAndReturns:
      "Free pan-India prepaid delivery on orders ₹499+. All sales are final; verified transit damage replaced with unboxing video.",
  };
}

const getCachedStorefrontProducts = unstable_cache(
  async (): Promise<{
    products: Product[];
    collections: Collection[];
    source: "supabase" | "mock";
  }> => {
    if (!isSupabaseConfigured()) {
      return {
        products: MOCK_PRODUCTS,
        collections: COLLECTIONS,
        source: "mock",
      };
    }

    try {
      const supabase = createPublicSupabaseClient();
      if (!supabase) {
        return {
          products: MOCK_PRODUCTS,
          collections: COLLECTIONS,
          source: "mock",
        };
      }

      // Slim column selection: omits large description text on catalog list queries
      const [{ data: productRows, error: prodErr }, { data: categoryRows }] =
        await Promise.all([
          supabase
            .from("products")
            .select(
              "id, title, slug, base_price, compare_at_price, gst_percent, tags, is_active, is_featured, images, created_at, categories (name, slug), product_variants (id, name, price, stock_quantity)"
            )
            .eq("is_active", true)
            .order("created_at", { ascending: false }),
          supabase
            .from("categories")
            .select("name, slug, subtitle, tag, image_url"),
        ]);

      if (prodErr || !productRows) {
        return {
          products: MOCK_PRODUCTS,
          collections: COLLECTIONS,
          source: "mock",
        };
      }

      const products = (productRows as unknown as SupabaseProductRow[]).map(
        (row) => mapSupabaseProduct(row, 700)
      );

      const collections: Collection[] =
        Array.isArray(categoryRows) && categoryRows.length > 0
          ? categoryRows.map((cat) => {
              const mappedSlug =
                CATEGORY_TO_COLLECTION[cat.name] ?? "viral-daily-finds";
              return {
                slug: mappedSlug,
                title: cat.name,
                subtitle: cat.subtitle ?? "",
                tag: cat.tag ?? "Featured",
                image: optimizeImageUrl(
                  cat.image_url ?? "/images/hero-daily-finds.jpg",
                  800
                ),
                href: `/shop?category=${encodeURIComponent(cat.name)}`,
              };
            })
          : COLLECTIONS;

      return {
        products: products.length > 0 ? products : MOCK_PRODUCTS,
        collections,
        source: "supabase",
      };
    } catch {
      return {
        products: MOCK_PRODUCTS,
        collections: COLLECTIONS,
        source: "mock",
      };
    }
  },
  ["storefront-catalog-v1"],
  { revalidate: 3600, tags: ["catalog", "products"] }
);

export async function fetchStorefrontProducts() {
  return getCachedStorefrontProducts();
}

const getCachedProductBySlug = unstable_cache(
  async (
    slug: string
  ): Promise<{ product: Product | null; related: Product[] }> => {
    if (!isSupabaseConfigured()) {
      const found = getMockProductBySlug(slug) ?? null;
      const related = found
        ? MOCK_PRODUCTS.filter(
            (p) => p.id !== found.id && p.category === found.category
          ).slice(0, 4)
        : [];
      return { product: found, related };
    }

    try {
      const supabase = createPublicSupabaseClient();
      if (!supabase) {
        const found = getMockProductBySlug(slug) ?? null;
        return { product: found, related: [] };
      }

      // Query ONLY the requested product by slug instead of downloading the entire catalog
      const { data: productRow, error } = await supabase
        .from("products")
        .select(
          "id, title, slug, description, category_id, base_price, compare_at_price, gst_percent, tags, is_active, is_featured, images, created_at, categories (id, name, slug), product_variants (id, name, sku, price, stock_quantity)"
        )
        .eq("slug", slug)
        .eq("is_active", true)
        .maybeSingle();

      if (error || !productRow) {
        const mockFallback = getMockProductBySlug(slug) ?? null;
        return { product: mockFallback, related: [] };
      }

      const typedRow = productRow as unknown as SupabaseProductRow;
      const product = mapSupabaseProduct(typedRow, 1100);

      let related: Product[] = [];
      if (typedRow.category_id) {
        const { data: relRows } = await supabase
          .from("products")
          .select(
            "id, title, slug, base_price, compare_at_price, gst_percent, tags, is_active, is_featured, images, created_at, categories (name, slug), product_variants (id, name, price, stock_quantity)"
          )
          .eq("is_active", true)
          .eq("category_id", typedRow.category_id)
          .neq("id", typedRow.id)
          .limit(4);

        if (Array.isArray(relRows)) {
          related = (relRows as unknown as SupabaseProductRow[]).map((r) =>
            mapSupabaseProduct(r, 700)
          );
        }
      }

      return { product, related };
    } catch {
      const found = getMockProductBySlug(slug) ?? null;
      return { product: found, related: [] };
    }
  },
  ["storefront-product-by-slug-v1"],
  { revalidate: 3600, tags: ["catalog", "products"] }
);

export async function fetchStorefrontProductBySlug(slug: string) {
  return getCachedProductBySlug(slug);
}

const getCachedHeroBanner = unstable_cache(
  async (): Promise<HeroBannerConfig> => {
    if (!isSupabaseConfigured()) {
      return INITIAL_HERO_BANNER;
    }

    try {
      const supabase = createPublicSupabaseClient();
      if (!supabase) return INITIAL_HERO_BANNER;

      const { data } = await supabase
        .from("store_settings")
        .select("value")
        .eq("key", "hero_banner")
        .maybeSingle();

      if (data?.value && typeof data.value === "object") {
        const merged = {
          ...INITIAL_HERO_BANNER,
          ...(data.value as Partial<HeroBannerConfig>),
        };
        return {
          ...merged,
          backgroundImage: optimizeImageUrl(merged.backgroundImage, 1600),
        };
      }
      return INITIAL_HERO_BANNER;
    } catch {
      return INITIAL_HERO_BANNER;
    }
  },
  ["storefront-hero-banner-v1"],
  { revalidate: 3600, tags: ["hero-banner", "catalog"] }
);

export async function fetchHeroBannerConfig(): Promise<HeroBannerConfig> {
  return getCachedHeroBanner();
}
