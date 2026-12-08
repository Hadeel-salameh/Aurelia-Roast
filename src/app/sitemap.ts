import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const now = new Date();
  return [
    { url: base, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/orders/lookup`, lastModified: now, changeFrequency: "monthly", priority: 0.3 },
    { url: `${base}/reservations/lookup`, lastModified: now, changeFrequency: "monthly", priority: 0.3 },
  ];
}
