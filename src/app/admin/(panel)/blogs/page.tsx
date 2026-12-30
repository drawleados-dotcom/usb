import { ChevronRight, Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { postDate } from "@/components/blog/post-view";
import { primaryButton } from "@/components/admin/form";
import { PageTitle } from "@/components/admin/page-title";
import { requireAdmin } from "@/lib/auth/session";
import { listPosts } from "@/lib/blog/store";

// Every admin page checks the sign-in first and may redirect, so it can't render instantly.
export const instant = false;

export const metadata = { title: "Blogs" };

export default async function BlogsPage() {
  await requireAdmin();
  const posts = listPosts();
  return (
    <>
      <PageTitle title="Blogs" text="Write and update your articles. Drafts stay hidden until you publish them." view="/blog">
        <Link href="/admin/blogs/new" className={primaryButton}>
          <Plus className="size-4" />
          New post
        </Link>
      </PageTitle>
      {posts.length === 0 ? (
        <p className="rounded-xl border border-black/10 bg-white p-6 text-[15px] text-slate">No posts yet. Write your first one.</p>
      ) : (
        <ul className="divide-y divide-black/10 overflow-hidden rounded-xl border border-black/10 bg-white">
          {posts.map((post) => (
            <li key={post.id}>
              <Link href={`/admin/blogs/${post.id}`} className="flex items-center gap-4 px-5 py-3.5 transition hover:bg-black/[0.03]">
                <span className="relative h-12 w-[72px] shrink-0 overflow-hidden rounded-md bg-black/5">
                  {post.image && <Image src={post.image} alt="" fill sizes="72px" className="object-cover" />}
                </span>
                <span className="min-w-0 grow">
                  <span className="block truncate text-[15px] font-medium text-ink">{post.title}</span>
                  <span className="block text-[13px] text-slate-light">
                    {post.status === "draft" ? "Draft" : `Published ${postDate(post.date)}`}
                    {post.category && `, ${post.category}`}
                  </span>
                </span>
                <ChevronRight aria-hidden className="size-4 shrink-0 text-slate" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
