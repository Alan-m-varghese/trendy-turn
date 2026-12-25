import React from "react";
import type { Metadata } from "next";
import { CheckoutClient } from "@/components/checkout/CheckoutClient";

export const metadata: Metadata = {
  title: "Checkout | TRENDY TURN — Online Shoppy",
  description:
    "Complete your Trendy Turn order with complimentary express courier options.",
};

export default function CheckoutPage() {
  return <CheckoutClient />;
}
