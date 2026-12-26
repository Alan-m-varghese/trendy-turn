export const BUSINESS_INFO = {
  brandName: "TRENDY TURN",
  tradeName:
    process.env.NEXT_PUBLIC_BUSINESS_LEGAL_NAME?.trim() ||
    "Trendy Turn (Online Shoppy)",
  supportEmail:
    process.env.NEXT_PUBLIC_SUPPORT_EMAIL?.trim() ||
    "trendyturn.shopy777@gmail.com",
  supportPhone: process.env.NEXT_PUBLIC_SUPPORT_PHONE?.trim() || "",
  operatingAddress: process.env.NEXT_PUBLIC_BUSINESS_ADDRESS?.trim() || "",
  supportHours: "Monday – Saturday, 10:00 AM – 6:30 PM IST",
  country: "India",
  instagramHandle: "@trendy_turn_ig",
  instagramUrl: "https://www.instagram.com/trendy_turn_ig/",
} as const;
