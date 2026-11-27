import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/config/site";

/**
 * Next.js 16 robots.txt configuration.
 * Allows indexing of public storefront routes and explicitly disallows
 * administrative, customer-private, authentication, and internal API routes.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/menu"],
      disallow: [
        "/admin/",
        "/account/",
        "/orders/",
        "/cart",
        "/checkout",
        "/login",
        "/register",
        "/api/",
      ],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
