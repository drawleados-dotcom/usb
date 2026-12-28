import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { PageTitle } from "@/components/admin/page-title";
import { requireAdmin } from "@/lib/auth/session";
import { defaultContent, type Content, type SectionKey } from "@/lib/content/defaults";
import { sections } from "@/lib/content/schema";
import { readContent, readUpdateTimes } from "@/lib/content/store";

// Every admin page checks the sign-in first and may redirect, so it can't render instantly.
export const instant = false;

const formatDate = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });

/** Placeholder content that should be replaced before the site goes live. */
function findPlaceholders({ links, nav }: Content, updated: Partial<Record<SectionKey, number>>) {
  const defaults = defaultContent.links;
  const todo: { section: SectionKey; text: string }[] = [];
  if (links.consultation === defaults.consultation) todo.push({ section: "links", text: "Add your WhatsApp link for Book a Consultation" });
  if (links.contact === defaults.contact) todo.push({ section: "links", text: "Add a phone, email or page for Contact Us" });
  if (links.youtube === defaults.youtube) todo.push({ section: "links", text: "Add your YouTube channel link" });
  if (nav.some((item) => item.label === "Blog" && item.href === "#team")) todo.push({ section: "nav", text: "Point Blog to a real page, or remove it" });
  if (nav.some((item) => item.label === "Construction Calculator" && item.href === "#packages"))
    todo.push({ section: "nav", text: "Point Construction Calculator to a real page, or remove it" });
  if (!updated.projects) todo.push({ section: "projects", text: "Replace the sample projects" });
  if (!updated.stories) todo.push({ section: "stories", text: "Replace the repeated sample customer story" });
  if (!updated.reviews) todo.push({ section: "reviews", text: "Replace the sample reviews with real ones" });
  if (!updated.faqs) todo.push({ section: "faqs", text: "Check the drafted FAQ answers" });
  return todo;
}

async function Overview() {
  await requireAdmin();
  const content = readContent();
  const updated = readUpdateTimes();
  const todo = findPlaceholders(content, updated);

  return (
    <>
      <PageTitle title="Overview" text="Choose a section to edit. Saved changes show on the website straight away." />
      {todo.length > 0 && (
        <section className="mb-8 rounded-xl border border-cream-border bg-cream p-5">
          <h2 className="font-heading text-[17px] font-semibold text-navy">Before you go live</h2>
          <ul className="mt-2">
            {todo.map((item) => (
              <li key={item.text}>
                <Link href={`/admin/${item.section}`} className="flex min-h-10 items-center gap-2 text-[15px] text-ink hover:underline">
                  <span aria-hidden className="size-2 shrink-0 rounded-full bg-amber-dot" />
                  {item.text}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      <ul className="divide-y divide-black/10 rounded-xl border border-black/10 bg-white">
        {sections.map((section) => {
          const value = content[section.key];
          const time = updated[section.key];
          return (
            <li key={section.key}>
              <Link href={`/admin/${section.key}`} className="flex items-center gap-4 px-5 py-3.5 transition hover:bg-black/[0.03]">
                <span className="min-w-0 grow">
                  <span className="block text-[15px] font-medium text-ink">
                    {section.title}
                    {Array.isArray(value) && <span className="font-normal text-slate-light"> ({value.length})</span>}
                  </span>
                  <span className="block text-[13px] text-slate-light">
                    {time ? `Edited ${formatDate.format(time)}` : "Original content"}
                  </span>
                </span>
                <ChevronRight aria-hidden className="size-4 text-slate" />
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}

export default function OverviewPage() {
  return (
    <Suspense fallback={<p className="text-slate">Loading…</p>}>
      <Overview />
    </Suspense>
  );
}
