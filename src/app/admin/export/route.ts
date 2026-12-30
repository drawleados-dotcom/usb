import type { NextRequest } from "next/server";
import { getAdmin } from "@/lib/auth/session";
import { toCsv } from "@/lib/leads/csv";
import { formatDate } from "@/lib/leads/dates";
import { readLeadFilter } from "@/lib/leads/filter";
import { formLabels, statusLabel } from "@/lib/leads/statuses";
import { listLeads } from "@/lib/leads/store";

export async function GET(request: NextRequest) {
  if (!(await getAdmin())) return Response.redirect(new URL("/admin/login", request.url));
  const { filter } = readLeadFilter(Object.fromEntries(request.nextUrl.searchParams));
  const header = ["Date", "Name", "Phone", "Email", "Message", "Other answers", "Status", "Source", "Campaign", "Form", "Page", "Notes"];
  const rows = listLeads(filter).map((lead) => [
    formatDate(lead.createdAt),
    lead.name,
    lead.phone,
    lead.email,
    lead.message,
    lead.answers.map(({ label, value }) => `${label}: ${value}`).join("\n"),
    statusLabel(lead.status),
    lead.source,
    lead.utmCampaign,
    formLabels[lead.form] ?? lead.form,
    lead.page,
    lead.notes,
  ]);
  return new Response(toCsv([header, ...rows]), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="leads.csv"',
      "Cache-Control": "private, no-store",
    },
  });
}
