import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PostView } from "@/components/blog/post-view";
import { SiteShell } from "@/components/layout/site-shell";
import { ContentLink } from "@/components/shared/content-link";
import { Button } from "@/components/ui/button";
import { getPublishedPosts } from "@/lib/blog/store";
import { pageHref } from "@/lib/content/page-href";
import { pageMetadata } from "@/lib/content/metadata";
import { getContent } from "@/lib/content/store";

// Waits for the article, so a wrong address answers with a real 404.
export const instant = false;
export const ensureStatic = "navigation";

type Props = PageProps<"/blog/[slug]">;

const findPost = async (params: Props["params"]) => {
  const { slug } = await params;
  return (await getPublishedPosts()).find((post) => post.slug === slug);
};

export async function generateStaticParams() {
  const posts = await getPublishedPosts();
  // Next.js needs at least one address, even before the first article.
  return posts.length ? posts.map(({ slug }) => ({ slug })) : [{ slug: "_" }];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await findPost(params);
  if (!post) return { title: "Page not found" };
  return pageMetadata({
    title: post.seoTitle || post.title,
    description: post.seoDescription || post.excerpt,
    image: post.image,
    path: `/blog/${post.slug}`,
    article: { date: post.date },
  });
}

export default async function PostPage({ params }: Props) {
  const post = await findPost(params);
  if (!post) notFound();
  const { blogPage, links } = await getContent();
  return (
    <SiteShell path="/blog">
      <main className="frame pt-8 pb-20 md:pt-12 md:pb-28">
        <p className="mx-auto mb-6 max-w-[760px]">
          <Link href="/blog" className="text-[15px] font-medium text-navy underline underline-offset-4">
            All articles
          </Link>
        </p>
        <PostView post={post} />
        <aside className="mx-auto mt-14 max-w-[760px] rounded-[24px] border border-cream-border bg-cream p-6 md:p-9">
          <h2 className="font-heading text-[24px] leading-tight font-semibold text-navy">{blogPage.ctaTitle}</h2>
          <p className="mt-2 text-[17px] leading-7 text-slate">{blogPage.ctaText}</p>
          <Button asChild size="md" className="mt-5 px-7 font-medium">
            <ContentLink href={pageHref(links.consultation, "/blog")}>{blogPage.ctaButton}</ContentLink>
          </Button>
        </aside>
      </main>
    </SiteShell>
  );
}
