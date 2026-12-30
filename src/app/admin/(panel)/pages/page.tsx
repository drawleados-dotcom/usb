import { LinkList } from "@/components/admin/link-list";
import { PageTitle } from "@/components/admin/page-title";
import { requireAdmin } from "@/lib/auth/session";
import { pageAreas } from "@/lib/content/panels";

// Every admin page checks the sign-in first and may redirect, so it can't render instantly.
export const instant = false;

export const metadata = { title: "Pages" };

export default async function PagesPage() {
  await requireAdmin();
  return (
    <>
      <PageTitle title="Pages" text="Choose a page, then the section you want to change. You can edit its text, photos and buttons." />
      <LinkList items={pageAreas.map((area) => ({ href: `/admin/${area.path}`, title: area.title, text: area.description }))} />
    </>
  );
}
