import type { Metadata, Viewport } from "next";
import "./globals.css";
import { CartProvider } from "@/components/cart/CartProvider";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "AURELIA ROAST — Artisanal Small-Batch Roastery & Specialty Coffee House",
    template: "%s · AURELIA ROAST",
  },
  description:
    "AURELIA ROAST is an artisanal small-batch roastery and specialty coffee house in Mayfair, SoHo and DIFC. Single-origin beans roasted to order, a signature espresso bar, artisanal pastries and live table reservations.",
  keywords: [
    "specialty coffee",
    "roastery",
    "single origin beans",
    "espresso bar",
    "cold brew",
    "table reservation",
    "Mayfair coffee",
    "SoHo coffee",
    "DIFC coffee",
  ],
  authors: [{ name: "Aurelia Roast" }],
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "AURELIA ROAST",
    title: "AURELIA ROAST — Roasted in small batches, poured with intent.",
    description:
      "Single-origin beans roasted to order, a signature espresso bar, artisanal pastries and live table reservations across Mayfair, SoHo and DIFC.",
    images: [
      {
        url: "https://images.pexels.com/videos/7487663/barista-bean-blur-breakfast-7487663.jpeg?auto=compress&cs=tinysrgb&h=627&fit=crop&w=1200",
        width: 1200,
        height: 627,
        alt: "Coffee beans being poured into a grinder",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "AURELIA ROAST — Artisanal Small-Batch Roastery",
    description:
      "Single-origin beans roasted to order, espresso bar, pastries and table reservations.",
  },
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#23130A",
  width: "device-width",
  initialScale: 1,
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <link
          rel="preload"
          href="/fonts/cormorant-garamond-normal-latin.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href="/fonts/plus-jakarta-sans-normal-latin.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      </head>
      <body>
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
