import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/content/metadata";

/** Hiding the website is done with a noindex tag, which Google can only see if it may open the pages. */
export default async function robots(): Promise<MetadataRoute.Robots> {
  const base = await getSiteUrl();
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api/"] },
    ...(base && { sitemap: `${base}/sitemap.xml` }),
  };
}
