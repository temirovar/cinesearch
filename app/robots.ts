import type { MetadataRoute } from "next";

import { getSiteUrl } from "@/lib/seo";

/** Personal, device-local pages are not useful in search results. */
const PRIVATE_PATHS = ["/watchlist", "/favorites"];

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl();
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", ...PRIVATE_PATHS],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
