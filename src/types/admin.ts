import { ProductCategory } from "@/types";

export type ProductPublishStatus = "active" | "draft";

export interface AdminVariantRow {
  id: string;
  options: Record<string, string>; // e.g., { Color: "Oxblood", Size: "2 Litre" }
  label: string; // e.g., "Oxblood / 2 Litre"
  skuSuffix: string;
  priceOverride?: number;
  stock: number;
}

export interface AdminVariantOptionGroup {
  name: string; // e.g. "Color" or "Size / Pack"
  values: string[];
}

export interface AdminProduct {
  id: string;
  title: string;
  slug: string;
  sku: string;
  category: ProductCategory;
  description: string;
  tags: string[];
  featured: boolean;
  status: ProductPublishStatus;
  basePrice: number;
  compareAtPrice?: number;
  gstPercent: number;
  images: string[]; // First image is Primary
  optionGroups: AdminVariantOptionGroup[];
  variants: AdminVariantRow[];
  updatedAt: string;
}

export type OrderStatus =
  | "Pending"
  | "Confirmed"
  | "Shipped"
  | "Delivered"
  | "Cancelled";

export interface AdminOrderItem {
  productId: string;
  title: string;
  variantLabel: string;
  sku: string;
  image: string;
  quantity: number;
  unitPrice: number;
}

export interface AdminOrder {
  id: string;
  orderNumber: string;
  createdAt: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  addressLine: string;
  city: string;
  state: string;
  pinCode: string;
  paymentMethod: "UPI" | "Card";
  paymentStatus?: "pending" | "paid" | "failed" | "refunded";
  paymentRef: string;
  items: AdminOrderItem[];
  subtotal: number;
  discount: number;
  shippingFee: number;
  total: number;
  status: OrderStatus;
  courierName: string;
  trackingId: string;
  internalNote: string;
}

export type CouponDiscountType = "percentage" | "flat";

export interface AdminCoupon {
  id: string;
  code: string;
  discountType: CouponDiscountType;
  discountValue: number;
  minOrderValue: number;
  expiryDate: string;
  usageCount: number;
  active: boolean;
}

export interface HeroBannerConfig {
  headline: string;
  accentHeadline: string;
  subheadline: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
  backgroundImage: string;
  updatedAt: string;
}
