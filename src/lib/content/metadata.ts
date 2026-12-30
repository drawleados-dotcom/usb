import "server-only";
import type { Metadata } from "next";
import { getContent } from "./store";

type PageSeo = { title: string; description: string; image: string; path: string; article?: { date: string } };

export async function getSiteUrl() {
  const { siteUrl } = (await getContent()).seo;
  return URL.canParse(siteUrl) ? new URL(siteUrl).origin : null;
}

/** Search and sharing details for one page. */
export async function pageMetadata({ title, description, image, path, article }: PageSeo): Promise<Metadata> {
  const { seo } = await getContent();
  const base = await getSiteUrl();
  const picture = image || seo.image;
  // Sharing pictures need a full address, so they wait until the website address is set.
  const images = base && picture ? [new URL(picture, base).href] : undefined;
  return {
    title,
    description,
    ...(base && { alternates: { canonical: new URL(path, base).href } }),
    openGraph: {
      title,
      description,
      siteName: seo.siteName,
      images,
      ...(base && { url: new URL(path, base).href }),
      ...(article ? { type: "article", publishedTime: article.date } : { type: "website" }),
    },
    twitter: { card: images ? "summary_large_image" : "summary" },
    ...(seo.visible === "no" && { robots: { index: false, follow: false } }),
  };
}
