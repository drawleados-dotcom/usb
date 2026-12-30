import { AddLeadForm } from "@/components/admin/lead-forms";
import { PageTitle } from "@/components/admin/page-title";
import { requireAdmin } from "@/lib/auth/session";
import { listSources } from "@/lib/leads/store";

// Every admin page checks the sign-in first and may redirect, so it can't render instantly.
export const instant = false;

export const metadata = { title: "Add lead" };

export default async function NewLeadPage() {
  await requireAdmin();
  return (
    <>
      <PageTitle title="Add lead" text="For people who called, walked in or were referred." back={{ href: "/admin/leads", label: "Leads" }} />
      <div className="rounded-xl border border-black/10 bg-white p-5 md:p-7">
        <AddLeadForm sources={listSources().map(({ id, name }) => ({ id, name }))} />
      </div>
    </>
  );
}
