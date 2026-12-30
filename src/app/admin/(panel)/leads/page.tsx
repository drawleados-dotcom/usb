import { Download, Plus } from "lucide-react";
import Form from "next/form";
import Link from "next/link";
import { inputClass, primaryButton, secondaryButton } from "@/components/admin/form";
import { LeadTable } from "@/components/admin/lead-table";
import { PageTitle } from "@/components/admin/page-title";
import { requireAdmin } from "@/lib/auth/session";
import { readLeadFilter } from "@/lib/leads/filter";
import { leadStatuses } from "@/lib/leads/statuses";
import { countLeads, listLeads, listSources } from "@/lib/leads/store";

// Every admin page checks the sign-in first and may redirect, so it can't render instantly.
export const instant = false;

export const metadata = { title: "Leads" };

const PAGE_SIZE = 25;

export default async function LeadsPage({ searchParams }: PageProps<"/admin/leads">) {
  await requireAdmin();
  const params = await searchParams;
  const { filter, query } = readLeadFilter(params);
  const total = countLeads(filter);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(pages, Math.max(1, Math.trunc(Number(params.page)) || 1));
  const leads = listLeads(filter, PAGE_SIZE, (page - 1) * PAGE_SIZE);
  const filtered = query.size > 0;
  const pageLink = (number: number) => `/admin/leads?${new URLSearchParams([...query, ["page", String(number)]])}`;

  return (
    <>
      <PageTitle title="Leads" text="Everyone who sent a form, newest first.">
        <a href={`/admin/export?${query}`} download className={secondaryButton}>
          <Download className="size-4" />
          Export
        </a>
        <Link href="/admin/leads/new" className={primaryButton}>
          <Plus className="size-4" />
          Add lead
        </Link>
      </PageTitle>
      <Form action="/admin/leads" key={String(query)} className="mb-5 grid gap-3 sm:grid-cols-[1fr_auto_auto_auto]">
        <input name="search" type="search" aria-label="Search leads" placeholder="Search name, phone or email" defaultValue={filter.search} className={inputClass} />
        <select name="status" aria-label="Status" defaultValue={filter.status ?? ""} className={inputClass}>
          <option value="">Every status</option>
          {leadStatuses.map((status) => (
            <option key={status.value} value={status.value}>{status.label}</option>
          ))}
        </select>
        <select name="source" aria-label="Source" defaultValue={filter.source ?? ""} className={inputClass}>
          <option value="">Every source</option>
          {listSources().map((source) => (
            <option key={source.id} value={source.id}>{source.name}</option>
          ))}
        </select>
        <button className={secondaryButton}>Filter</button>
      </Form>
      <p className="mb-3 text-[14px] text-slate">
        {total === 1 ? "1 lead" : `${total} leads`}
        {filtered && (
          <>
            {total === 1 ? " matches. " : " match. "}
            <Link href="/admin/leads" className="underline underline-offset-2">Show all</Link>
          </>
        )}
      </p>
      {leads.length ? (
        <LeadTable leads={leads} />
      ) : (
        <p className="rounded-xl border border-black/10 bg-white p-6 text-[15px] text-slate">
          {filtered ? "No leads match these filters." : "No leads yet. Enquiries from the contact form, popup and calculator will appear here."}
        </p>
      )}
      {pages > 1 && (
        <nav aria-label="Pages" className="mt-5 flex items-center justify-between gap-4 text-[14px] text-slate">
          {page > 1 ? <Link href={pageLink(page - 1)} className={secondaryButton}>Newer</Link> : <span />}
          <span>Page {page} of {pages}</span>
          {page < pages ? <Link href={pageLink(page + 1)} className={secondaryButton}>Older</Link> : <span />}
        </nav>
      )}
    </>
  );
}
