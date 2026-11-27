import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/config/site";

/**
 * Next.js 16 dynamic sitemap generator.
 * Only includes publicly accessible marketing and catalog pages.
 * Excludes private customer, authentication, admin, and cart/checkout/order pages.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const currentDate = new Date();

  return [
    {
      url: `${SITE_URL}`,
      lastModified: currentDate,
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/menu`,
      lastModified: currentDate,
      changeFrequency: "daily",
      priority: 0.8,
    },
  ];
}
