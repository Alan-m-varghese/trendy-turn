export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export const FREE_SHIPPING_THRESHOLD = 499;

export const PROMO_CODES: Record<string, { discountRate: number; label: string }> = {
  TRENDY15: { discountRate: 0.15, label: "15% Welcome Offer" },
  TURN10: { discountRate: 0.1, label: "10% Store Privilege" },
  FESTIVE20: { discountRate: 0.2, label: "20% Festive Store Offer" },
};

/**
 * Injects Cloudinary automatic format/quality/width transformations to minimize bandwidth.
 */
export function optimizeImageUrl(url: string, width = 800): string {
  if (!url || !url.includes("res.cloudinary.com") || !url.includes("/upload/")) {
    return url;
  }
  if (url.includes("/upload/f_auto")) {
    return url;
  }
  return url.replace("/upload/", `/upload/f_auto,q_auto,w_${width},c_limit/`);
}
