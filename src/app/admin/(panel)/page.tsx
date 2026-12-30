import Link from "next/link";
import { LeadTable } from "@/components/admin/lead-table";
import { PageTitle } from "@/components/admin/page-title";
import { requireAdmin } from "@/lib/auth/session";
import { listPosts } from "@/lib/blog/store";
import { defaultContent, type Content, type SectionKey } from "@/lib/content/defaults";
import { readContent, readUpdateTimes } from "@/lib/content/store";
import { readGoogleSettings } from "@/lib/google-reviews";
import { countLeads, listLeads } from "@/lib/leads/store";

// Every admin page checks the sign-in first and may redirect, so it can't render instantly.
export const instant = false;

/** Things to finish before the site goes live. */
function findTodos(content: Content, updated: Partial<Record<SectionKey, number>>) {
  const { business, seo, nav } = content;
  const { live, apiKey } = readGoogleSettings();
  const hasPosts = listPosts().some((post) => post.status === "published");
  return [
    !(business.phone || business.whatsapp || business.email) && { href: "settings/business", text: "Add your phone, WhatsApp or email" },
    !seo.siteUrl && { href: "seo/general", text: "Add your website address, so Google gets a sitemap" },
    !updated.projects && { href: "pages/home/projects", text: "Replace the sample projects" },
    !(live && apiKey) && JSON.stringify(content.reviews) === JSON.stringify(defaultContent.reviews) && { href: "google-reviews", text: "Connect Google reviews, or replace the sample reviews with real ones" },
    !updated.faqs && { href: "pages/home/faq", text: "Check the drafted FAQ answers" },
    !hasPosts && nav.some((item) => item.href === "/blog") && { href: "blogs", text: "Publish your first blog post, or remove Blog from the menu" },
  ].filter((item) => typeof item === "object");
}

export default async function DashboardPage() {
  await requireAdmin();
  const todos = findTodos(readContent(), readUpdateTimes());
  const waiting = countLeads({ status: "new" });
  const leads = listLeads({}, 6);

  return (
    <>
      <PageTitle
        title="Dashboard"
        text={waiting === 0 ? "No new leads are waiting." : waiting === 1 ? "1 new lead is waiting for a reply." : `${waiting} new leads are waiting for a reply.`}
      />
      {todos.length > 0 && (
        <section className="mb-8 rounded-xl border border-cream-border bg-cream p-5">
          <h2 className="font-heading text-[17px] font-semibold text-navy">Before you go live</h2>
          <ul className="mt-2">
            {todos.map((item) => (
              <li key={item.text}>
                <Link href={`/admin/${item.href}`} className="flex min-h-10 items-center gap-2 text-[15px] text-ink hover:underline">
                  <span aria-hidden className="size-2 shrink-0 rounded-full bg-amber-dot" />
                  {item.text}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      <section>
        <div className="mb-4 flex items-baseline justify-between gap-4">
          <h2 className="font-heading text-[18px] font-semibold text-navy">Latest leads</h2>
          {leads.length > 0 && <Link href="/admin/leads" className="text-[14px] text-slate underline underline-offset-2">See all</Link>}
        </div>
        {leads.length ? (
          <LeadTable leads={leads} />
        ) : (
          <p className="rounded-xl border border-black/10 bg-white p-6 text-[15px] text-slate">Enquiries from your website will appear here.</p>
        )}
      </section>
    </>
  );
}
