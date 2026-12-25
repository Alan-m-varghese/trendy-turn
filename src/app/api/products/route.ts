import { NextResponse } from "next/server";
import {
  fetchHeroBannerConfig,
  fetchStorefrontProducts,
} from "@/lib/supabase/queries";

export const revalidate = 3600;

export async function GET() {
  const [catalog, heroBanner] = await Promise.all([
    fetchStorefrontProducts(),
    fetchHeroBannerConfig(),
  ]);

  return NextResponse.json(
    {
      products: catalog.products,
      collections: catalog.collections,
      source: catalog.source,
      heroBanner,
    },
    {
      headers: {
        "Cache-Control":
          "public, s-maxage=300, stale-while-revalidate=3600",
      },
    }
  );
}
