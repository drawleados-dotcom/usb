import Link from "next/link";
import { notFound } from "next/navigation";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { LeadStatusForm } from "@/components/admin/lead-forms";
import { PageTitle } from "@/components/admin/page-title";
import { requireAdmin } from "@/lib/auth/session";
import { floorLabel, formatNumber, formatRupees } from "@/lib/calculator/engine";
import { calculationsOfLead } from "@/lib/calculator/store";
import { deleteLead } from "@/lib/leads/actions";
import { formatDate } from "@/lib/leads/dates";
import { formLabels } from "@/lib/leads/statuses";
import { listSources, readLead } from "@/lib/leads/store";

// Every admin page checks the sign-in first and may redirect, so it can't render instantly.
export const instant = false;

export const metadata = { title: "Lead" };

const card = "rounded-xl border border-black/10 bg-white p-5 md:p-7";

export default async function LeadPage({ params }: PageProps<"/admin/leads/[id]">) {
  await requireAdmin();
  const lead = readLead(Number((await params).id) || 0);
  if (!lead) notFound();

  const calculations = calculationsOfLead(lead.id);
  const phone = lead.phone.replace(/[^\d+]/g, "");
  const contact = [
    { label: "Phone", value: lead.phone, href: `tel:${phone}` },
    { label: "Email", value: lead.email, href: `mailto:${encodeURIComponent(lead.email)}` },
    { label: "Message", value: lead.message },
    ...lead.answers,
  ];
  const origin = [
    { label: "Form", value: formLabels[lead.form] ?? lead.form },
    { label: "Page", value: lead.page },
    { label: "Came from website", value: lead.referrer },
    { label: "Link source", value: lead.utmSource },
    { label: "Link medium", value: lead.utmMedium },
    { label: "Campaign", value: lead.utmCampaign },
  ];
  const details = (items: { label: string; value: string; href?: string }[]) => (
    <dl className="grid gap-4">
      {items.map(({ label, value, href }, i) =>
        value ? (
          <div key={i}>
            <dt className="text-[13px] text-slate-light">{label}</dt>
            <dd className="mt-0.5 text-[16px] leading-6 break-words whitespace-pre-line text-ink">
              {href ? <a href={href} className="underline underline-offset-2">{value}</a> : value}
            </dd>
          </div>
        ) : null,
      )}
    </dl>
  );

  return (
    <>
      <PageTitle title={lead.name || "No name"} text={`Received ${formatDate(lead.createdAt)}`} back={{ href: "/admin/leads", label: "Leads" }}>
        <ConfirmButton title="Delete this lead?" text="Their details and your notes will be removed for good." label="Delete lead" action={deleteLead.bind(null, lead.id)}>
          Delete
        </ConfirmButton>
      </PageTitle>
      <div className="grid items-start gap-6 lg:grid-cols-[3fr_2fr]">
        <div className="grid gap-6">
          <section className={card}>
            <h2 className="mb-5 font-heading text-[18px] font-semibold text-navy">Enquiry</h2>
            {details(contact)}
          </section>
          {calculations.length > 0 && (
            <section className={card}>
              <h2 className="mb-3 font-heading text-[18px] font-semibold text-navy">Cost calculated</h2>
              <ul className="divide-y divide-black/10">
                {calculations.map((item) => (
                  <li key={item.id} className="py-3">
                    <Link href={`/admin/calculations/${item.id}`} className="text-[16px] font-semibold text-ink underline underline-offset-2">
                      {formatRupees(item.total)}
                    </Link>
                    <p className="text-[14px] text-slate">
                      {formatNumber(item.totalArea)} sq.ft, {floorLabel(item.floors)}, {item.package}
                    </p>
                    <p className="text-[13px] text-slate-light">
                      {formatDate(item.createdAt)}, {item.method === "voice" ? "voice input" : "manual input"}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <section className={card}>
            <h2 className="mb-5 font-heading text-[18px] font-semibold text-navy">Where they came from</h2>
            {details(origin)}
          </section>
        </div>
        <section className={card}>
          <h2 className="mb-5 font-heading text-[18px] font-semibold text-navy">Follow-up</h2>
          <LeadStatusForm id={lead.id} status={lead.status} sourceId={lead.sourceId} notes={lead.notes} sources={listSources().map(({ id, name }) => ({ id, name }))} />
        </section>
      </div>
    </>
  );
}
