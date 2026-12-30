import { SourceList } from "@/components/admin/source-list";
import { PageTitle } from "@/components/admin/page-title";
import { requireAdmin } from "@/lib/auth/session";
import { getSiteUrl } from "@/lib/content/metadata";
import { listSources } from "@/lib/leads/store";

// Every admin page checks the sign-in first and may redirect, so it can't render instantly.
export const instant = false;

export const metadata = { title: "Lead sources" };

export default async function LeadSourcesPage() {
  await requireAdmin();
  return (
    <>
      <PageTitle
        title="Lead sources"
        text="Each lead gets a source automatically, from the link or website that brought the visitor. Share a source’s tracking link to be sure its leads are counted."
      />
      <SourceList sources={listSources()} siteUrl={await getSiteUrl()} />
    </>
  );
}
