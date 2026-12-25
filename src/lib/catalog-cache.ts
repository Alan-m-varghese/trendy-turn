import { MOCK_PRODUCTS } from "@/data/mockProducts";
import { Product } from "@/types";

let cachedProducts: Product[] | null = null;
let cachedAt = 0;
let inflight: Promise<Product[]> | null = null;

const CLIENT_TTL_MS = 5 * 60_000;

export async function getCachedClientCatalog(): Promise<Product[]> {
  const now = Date.now();
  if (cachedProducts && now - cachedAt < CLIENT_TTL_MS) {
    return cachedProducts;
  }

  if (inflight) {
    return inflight;
  }

  inflight = fetch("/api/products")
    .then((res) => (res.ok ? res.json() : null))
    .then((data: { products?: Product[] } | null) => {
      if (data?.products && data.products.length > 0) {
        cachedProducts = data.products;
        cachedAt = Date.now();
        return data.products;
      }
      return MOCK_PRODUCTS;
    })
    .catch(() => MOCK_PRODUCTS)
    .finally(() => {
      inflight = null;
    });

  return inflight;
}
