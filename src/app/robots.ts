import type { MetadataRoute } from "next";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://miyar.store";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin/", "/api/", "/cart/", "/checkout/", "/search", "/orders/"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
