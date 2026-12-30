import Image from "next/image";
import Link from "next/link";
import { postDate } from "@/components/blog/post-view";
import { SiteShell } from "@/components/layout/site-shell";
import { Heading, Lead } from "@/components/shared/heading";
import { Lines } from "@/components/shared/lines";
import { SectionBadge } from "@/components/shared/section-badge";
import { getPublishedPosts } from "@/lib/blog/store";
import { pageMetadata } from "@/lib/content/metadata";
import { getContent } from "@/lib/content/store";

export async function generateMetadata() {
  return pageMetadata({ ...(await getContent()).seoBlog, path: "/blog" });
}

export default async function BlogPage() {
  const [{ blogPage }, posts] = await Promise.all([getContent(), getPublishedPosts()]);
  return (
    <SiteShell path="/blog">
      <main className="bg-linear-to-b from-cream to-white to-[520px]">
        <div className="frame min-h-[60vh] pt-10 pb-20 md:pt-16 md:pb-28">
          <div className="text-center">
            <SectionBadge>{blogPage.badge}</SectionBadge>
            <Heading as="h1" className="mt-[18px] text-navy">
              <Lines text={blogPage.title} />
            </Heading>
            <Lead className="mx-auto mt-3 max-w-[720px] text-[clamp(16px,1.39vw,20px)]">
              <Lines text={blogPage.text} />
            </Lead>
          </div>
          {posts.length ? (
            <ul className="mt-10 grid gap-x-7 gap-y-10 sm:grid-cols-2 md:mt-14 lg:grid-cols-3">
              {posts.map((post) => (
                <li key={post.id}>
                  <Link href={`/blog/${post.slug}`} className="group block rounded-[20px]">
                    <span className="relative block aspect-video overflow-hidden rounded-[20px]">
                      <Image
                        src={post.image}
                        alt=""
                        fill
                        sizes="(min-width: 1024px) 420px, (min-width: 640px) 50vw, 100vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    </span>
                    <span className="mt-4 block text-[14px] text-slate">
                      {[post.category, postDate(post.date)].filter(Boolean).join(", ")}
                    </span>
                    <h2 className="mt-1.5 font-heading text-[20px] leading-snug font-semibold text-navy group-hover:underline">{post.title}</h2>
                    <span className="mt-2 line-clamp-3 block text-[15px] leading-6 text-slate">{post.excerpt}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-14 text-center text-[17px] text-slate">{blogPage.empty}</p>
          )}
        </div>
      </main>
    </SiteShell>
  );
}
