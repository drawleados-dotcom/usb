import Link from "next/link";
import { notFound } from "next/navigation";
import { DeletePostButton } from "@/components/admin/delete-post-button";
import { secondaryButton } from "@/components/admin/form";
import { PageTitle } from "@/components/admin/page-title";
import { PostEditor } from "@/components/admin/post-editor";
import { requireAdmin } from "@/lib/auth/session";
import { readPost } from "@/lib/blog/store";

// Every admin page checks the sign-in first and may redirect, so it can't render instantly.
export const instant = false;

export const metadata = { title: "Edit post" };

export default async function EditPostPage({ params }: PageProps<"/admin/blogs/[id]">) {
  await requireAdmin();
  const post = readPost(Number((await params).id) || 0);
  if (!post) notFound();
  const { id, ...initial } = post;
  return (
    <>
      <PageTitle title="Edit post" back={{ href: "/admin/blogs", label: "Blogs" }} view={post.status === "published" ? `/blog/${post.slug}` : undefined}>
        {post.status === "draft" && (
          <Link href={`/admin/blogs/${id}/preview`} className={secondaryButton}>Preview</Link>
        )}
        <DeletePostButton id={id} title={post.title} />
      </PageTitle>
      <PostEditor key={id} id={id} initial={initial} />
    </>
  );
}
