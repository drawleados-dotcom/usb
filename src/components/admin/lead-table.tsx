import Link from "next/link";
import { formatDate } from "@/lib/leads/dates";
import { statusLabel } from "@/lib/leads/statuses";
import type { Lead } from "@/lib/leads/store";
import { cn } from "@/lib/utils";

const tones: Record<string, string> = {
  new: "bg-brand text-black",
  won: "bg-emerald-100 text-emerald-900",
  lost: "bg-black/5 text-slate",
};

export const StatusBadge = ({ status }: { status: string }) => (
  <span className={cn("inline-block rounded-full px-2.5 text-[13px] leading-6 font-medium whitespace-nowrap", tones[status] ?? "bg-sky-100 text-sky-900")}>
    {statusLabel(status)}
  </span>
);

export function LeadTable({ leads }: { leads: Lead[] }) {
  return (
    <ul className="divide-y divide-black/10 overflow-hidden rounded-xl border border-black/10 bg-white">
      {leads.map((lead) => (
        <li key={lead.id}>
          <Link
            href={`/admin/leads/${lead.id}`}
            className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 px-5 py-3.5 transition hover:bg-black/[0.03] md:grid-cols-[1.3fr_1.2fr_1fr_1.2fr_110px]"
          >
            <span className="flex min-w-0 items-center gap-2">
              <span className="truncate text-[15px] font-medium text-ink">{lead.name || "No name"}</span>
              {lead.form === "calculator" && (
                <span className="shrink-0 rounded-full border border-cream-border bg-cream px-2 text-[12px] leading-5 text-ink">Calculator</span>
              )}
            </span>
            <span className="truncate text-[14px] text-slate max-md:order-3">{lead.phone || lead.email}</span>
            <span className="truncate text-[14px] text-slate max-md:order-4 max-md:text-right">{lead.source}</span>
            <span className="text-[14px] text-slate max-md:order-5">{formatDate(lead.createdAt)}</span>
            <span className="md:justify-self-end">
              <StatusBadge status={lead.status} />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
