import { z } from "zod";

export const productCategorySchema = z.enum([
  "Home & Living",
  "Car & Utility",
  "Hair & Style",
  "Gift Hampers",
]);

export const validateCouponSchema = z.object({
  code: z
    .string()
    .trim()
    .min(2, "Coupon code must be at least 2 characters.")
    .max(32, "Coupon code cannot exceed 32 characters.")
    .regex(/^[A-Za-z0-9_-]+$/, "Coupon code contains invalid characters."),
  subtotal: z.coerce.number().min(0).max(1_000_000).default(0),
});

export const orderItemInputSchema = z.object({
  productId: z.string().trim().min(1).max(100),
  name: z.string().trim().min(1).max(200),
  color: z.string().trim().min(1).max(80),
  size: z.string().trim().min(1).max(80),
  price: z.coerce.number().positive("Item price must be positive.").max(500_000),
  quantity: z.coerce
    .number()
    .int()
    .min(1, "Quantity must be at least 1.")
    .max(50, "Max 50 units per item."),
});

export const createOrderSchema = z.object({
  customerEmail: z.string().trim().email("Enter a valid email address."),
  shippingAddress: z.object({
    fullName: z.string().trim().min(2, "Full name is required.").max(120),
    phone: z
      .string()
      .trim()
      .min(8, "Enter a valid phone number.")
      .max(20)
      .regex(/^[+\d\s()-]+$/, "Phone number contains invalid characters."),
    address: z.string().trim().min(5, "Street address is required.").max(250),
    apartment: z.string().trim().max(120).optional().default(""),
    city: z.string().trim().min(2, "City is required.").max(80),
    state: z.string().trim().min(2, "State is required.").max(80),
    postalCode: z
      .string()
      .trim()
      .regex(/^[1-9][0-9]{5}$|^[A-Za-z0-9\s-]{4,10}$/, "Invalid PIN / postal code."),
    country: z.string().trim().min(2).max(60).default("India"),
  }),
  paymentMethod: z.enum(["UPI", "Card"]),
  subtotal: z.coerce.number().min(0).max(5_000_000),
  discountAmount: z.coerce.number().min(0).max(5_000_000).default(0),
  shippingFee: z.coerce.number().min(0).max(50_000).default(0),
  totalAmount: z.coerce.number().positive("Total amount must be positive.").max(5_000_000),
  couponCode: z
    .string()
    .trim()
    .max(32)
    .regex(/^[A-Za-z0-9_-]+$/)
    .nullable()
    .optional(),
  items: z
    .array(orderItemInputSchema)
    .min(1, "Order must contain at least 1 item.")
    .max(50),
});

export const adminVariantRowSchema = z.object({
  id: z.string().trim().min(1).max(100),
  options: z.record(z.string(), z.string()),
  label: z.string().trim().min(1).max(120),
  skuSuffix: z.string().trim().min(1).max(32),
  priceOverride: z.coerce.number().min(0).max(1_000_000).optional(),
  stock: z.coerce.number().int().min(0).max(100_000),
});

export const adminOptionGroupSchema = z.object({
  name: z.string().trim().min(1).max(60),
  values: z.array(z.string().trim().min(1).max(60)).max(30),
});

const safeImagePathOrUrl = z
  .string()
  .trim()
  .min(1)
  .max(2048)
  .refine(
    (val) =>
      val.startsWith("/images/") ||
      val.startsWith("https://res.cloudinary.com/") ||
      val.startsWith("https://"),
    "Images must be local /images/ paths or HTTPS URLs."
  );

export const createProductSchema = z.object({
  title: z.string().trim().min(2, "Product title is required.").max(180),
  slug: z
    .string()
    .trim()
    .min(2, "Slug is required.")
    .max(180)
    .regex(/^[a-z0-9-]+$/, "Slug may only contain lowercase letters, numbers, and hyphens."),
  sku: z.string().trim().min(2).max(64),
  category: productCategorySchema,
  description: z.string().max(10_000).default(""),
  tags: z.array(z.string().trim().min(1).max(40)).max(25).default([]),
  featured: z.boolean().default(false),
  status: z.enum(["active", "draft"]).default("active"),
  basePrice: z.coerce.number().positive("Base price must be > 0.").max(1_000_000),
  compareAtPrice: z.coerce.number().min(0).max(1_000_000).optional(),
  gstPercent: z.coerce.number().int().min(0).max(28).default(18),
  images: z.array(safeImagePathOrUrl).min(1, "At least one image is required.").max(12),
  optionGroups: z.array(adminOptionGroupSchema).max(5).default([]),
  variants: z.array(adminVariantRowSchema).max(100).default([]),
});

export const updateProductSchema = createProductSchema.partial();

export const updateOrderFulfillmentSchema = z.object({
  status: z.enum(["Pending", "Confirmed", "Shipped", "Delivered", "Cancelled"]),
  courierName: z.string().trim().max(80).default(""),
  trackingId: z.string().trim().max(80).default(""),
  internalNote: z.string().trim().max(500).default(""),
});

export const createCouponSchema = z.object({
  code: z
    .string()
    .trim()
    .min(2, "Code must be at least 2 characters.")
    .max(32)
    .regex(/^[A-Za-z0-9_-]+$/, "Code may only contain letters, numbers, - and _."),
  discountType: z.enum(["percentage", "flat"]),
  discountValue: z.coerce.number().positive("Discount value must be > 0.").max(100_000),
  minOrderValue: z.coerce.number().min(0).max(1_000_000).default(0),
  expiryDate: z.string().trim().min(4).max(32),
  active: z.boolean().default(true),
});

export const toggleCouponSchema = z.object({
  active: z.boolean(),
});

export const heroBannerSchema = z.object({
  headline: z.string().trim().min(2).max(120),
  accentHeadline: z.string().trim().max(120).default(""),
  subheadline: z.string().trim().min(5).max(500),
  primaryCtaLabel: z.string().trim().min(1).max(60),
  primaryCtaHref: z
    .string()
    .trim()
    .min(1)
    .max(200)
    .refine((val) => val.startsWith("/"), "CTA URL must be a relative path starting with /."),
  secondaryCtaLabel: z.string().trim().max(60).default(""),
  secondaryCtaHref: z.string().trim().max(200).default("/shop"),
  backgroundImage: safeImagePathOrUrl,
});

export const ALLOWED_UPLOAD_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);

export const MAX_UPLOAD_SIZE_BYTES = 10 * 1024 * 1024;

export const createRazorpayOrderSchema = z.object({
  customerEmail: z.string().trim().email("Enter a valid email address."),
  shippingAddress: createOrderSchema.shape.shippingAddress,
  deliveryMethod: z.enum(["standard", "priority"]).default("standard"),
  couponCode: z
    .string()
    .trim()
    .max(32)
    .regex(/^[A-Za-z0-9_-]+$/)
    .nullable()
    .optional(),
  items: z
    .array(
      z.object({
        productId: z.string().trim().min(1).max(100),
        variantId: z.string().trim().max(100).optional(),
        slug: z.string().trim().max(180).optional(),
        color: z.string().trim().max(80).default("Standard"),
        size: z.string().trim().max(80).default("Standard"),
        quantity: z.coerce
          .number()
          .int()
          .min(1, "Quantity must be at least 1.")
          .max(50, "Max 50 units per item."),
      })
    )
    .min(1, "Cart cannot be empty.")
    .max(50),
});

export const verifyRazorpayPaymentSchema = z.object({
  orderId: z.string().trim().min(1),
  razorpay_order_id: z.string().trim().min(1),
  razorpay_payment_id: z.string().trim().min(1),
  razorpay_signature: z.string().trim().min(1),
});
