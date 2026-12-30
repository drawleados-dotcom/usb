import { notFound } from "next/navigation";
import { PageTitle } from "@/components/admin/page-title";
import { PostView } from "@/components/blog/post-view";
import { requireAdmin } from "@/lib/auth/session";
import { readPost } from "@/lib/blog/store";

// Every admin page checks the sign-in first and may redirect, so it can't render instantly.
export const instant = false;

export const metadata = { title: "Preview" };

export default async function PreviewPage({ params }: PageProps<"/admin/blogs/[id]/preview">) {
  await requireAdmin();
  const post = readPost(Number((await params).id) || 0);
  if (!post) notFound();
  return (
    <>
      <PageTitle title="Preview" text="Only you can see this. It shows the last saved version." back={{ href: `/admin/blogs/${post.id}`, label: "Edit post" }} />
      <div className="rounded-xl border border-black/10 bg-white px-5 py-10 md:px-10">
        <PostView post={post} />
      </div>
    </>
  );
}
