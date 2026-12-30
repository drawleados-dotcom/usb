import type { MetadataRoute } from "next";
import { getPublishedPosts } from "@/lib/blog/store";
import { getSiteUrl } from "@/lib/content/metadata";

/** Empty until the website address is set under SEO. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [base, posts] = await Promise.all([getSiteUrl(), getPublishedPosts()]);
  if (!base) return [];
  return [
    ...["/", "/calculator", "/blog"].map((path) => ({ url: new URL(path, base).href })),
    ...posts.map((post) => ({ url: `${base}/blog/${post.slug}`, lastModified: new Date(post.updatedAt) })),
  ];
}
