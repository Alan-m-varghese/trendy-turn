import type { Metadata } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/context/StoreContext";
import { AppShell } from "@/components/layout/AppShell";
import { getSiteUrl } from "@/lib/supabase/config";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: "TRENDY TURN — Online Shoppy | Daily Finds, Utility & Gift Hampers",
    template: "%s | TRENDY TURN",
  },
  description:
    "Shop smart daily-life essentials, 48V car & home washers, foam sprayers, inflatable sofas, Arabic dial watches, flower claw clips, and curated gift hampers across India.",
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "TRENDY TURN",
    title: "TRENDY TURN — Online Shoppy | Daily Finds, Utility & Gift Hampers",
    description:
      "Curated daily utility essentials, car & home gadgets, watches, hair accessories, and gift hampers delivered across India.",
    images: [
      {
        url: "/images/hero-daily-finds.jpg",
        width: 1200,
        height: 630,
        alt: "Trendy Turn Daily Finds Showcase",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "TRENDY TURN — Online Shoppy",
    description:
      "Smart daily-life essentials, car & home washers, watches, claw clips & gift hampers across India.",
    images: ["/images/hero-daily-finds.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${cormorant.variable}`}
    >
      <body className="flex min-h-screen flex-col bg-ivory font-sans text-obsidian antialiased">
        <StoreProvider>
          <AppShell>{children}</AppShell>
        </StoreProvider>
      </body>
    </html>
  );
}
