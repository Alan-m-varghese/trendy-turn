import React from "react";
import { HomeClient } from "@/components/home/HomeClient";
import {
  fetchHeroBannerConfig,
  fetchStorefrontProducts,
} from "@/lib/supabase/queries";

export const revalidate = 3600;

export default async function HomePage() {
  const [catalog, heroBanner] = await Promise.all([
    fetchStorefrontProducts(),
    fetchHeroBannerConfig(),
  ]);

  return (
    <HomeClient
      products={catalog.products}
      collections={catalog.collections}
      heroBanner={heroBanner}
    />
  );
}
