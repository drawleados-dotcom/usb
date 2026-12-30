import { PageTitle } from "@/components/admin/page-title";
import { PostEditor } from "@/components/admin/post-editor";
import { requireAdmin } from "@/lib/auth/session";
import { emptyDoc } from "@/lib/blog/doc";

// Every admin page checks the sign-in first and may redirect, so it can't render instantly.
export const instant = false;

export const metadata = { title: "New post" };

export default async function NewPostPage() {
  await requireAdmin();
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
  return (
    <>
      <PageTitle title="New post" back={{ href: "/admin/blogs", label: "Blogs" }} />
      <PostEditor
        id={null}
        initial={{ slug: "", title: "", excerpt: "", image: "", alt: "", category: "", author: "", date: today, status: "draft", body: emptyDoc, seoTitle: "", seoDescription: "" }}
      />
    </>
  );
}
