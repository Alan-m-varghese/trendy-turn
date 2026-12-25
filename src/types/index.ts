export type ProductCategory =
  | "Home & Living"
  | "Car & Utility"
  | "Hair & Style"
  | "Gift Hampers";

export type CollectionSlug =
  | "viral-daily-finds"
  | "auto-home-care"
  | "accessories-watches"
  | "curated-hampers";

export interface ProductColor {
  name: string;
  hex: string;
  inStock: boolean;
}

export interface ProductSize {
  label: string;
  inStock: boolean;
}

export interface ProductVariantStock {
  variantId?: string;
  color: string;
  size: string;
  price?: number;
  stock: number;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  category: ProductCategory;
  collection: CollectionSlug;
  price: number;
  compareAtPrice?: number;
  badge?: "Best Seller" | "New Arrival" | "Limited Edit" | "Free Shipping";
  rating: number;
  reviewCount: number;
  inStock: boolean;
  isBestSeller: boolean;
  isNew: boolean;
  popularityScore: number;
  createdAt: string;
  images: string[];
  colors: ProductColor[];
  sizes: ProductSize[];
  variantMatrix: ProductVariantStock[];
  description: string;
  editorialNote: string;
  details: string[];
  materialsAndCare: string[];
  shippingAndReturns: string;
}

export interface Collection {
  slug: CollectionSlug;
  title: string;
  subtitle: string;
  tag: string;
  image: string;
  href: string;
}

export interface Testimonial {
  id: string;
  name: string;
  location: string;
  productPurchased: string;
  rating: number;
  quote: string;
}

export interface CartItem {
  key: string;
  productId: string;
  variantId?: string;
  slug: string;
  name: string;
  image: string;
  price: number;
  color: string;
  colorHex: string;
  size: string;
  quantity: number;
}
