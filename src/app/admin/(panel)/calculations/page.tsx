import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { secondaryButton } from "@/components/admin/form";
import { PageTitle } from "@/components/admin/page-title";
import { requireAdmin } from "@/lib/auth/session";
import { floorLabel, formatNumber, formatRupees } from "@/lib/calculator/engine";
import { sameText } from "@/lib/calculator/extract";
import { countCalculations, leadOfCalculation, listCalculations } from "@/lib/calculator/store";

// Every admin page checks the sign-in first and may redirect, so it can't render instantly.
export const instant = false;

export const metadata = { title: "Calculations" };

const PAGE_SIZE = 25;
const formatDate = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });

type Props = PageProps<"/admin/calculations">;

async function Calculations({ searchParams }: Pick<Props, "searchParams">) {
  await requireAdmin();
  const total = countCalculations();
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(pages, Math.max(1, Math.trunc(Number((await searchParams).page)) || 1));
  const items = listCalculations(null, PAGE_SIZE, (page - 1) * PAGE_SIZE).map((item) => ({ ...item, lead: leadOfCalculation(item.id) }));

  return (
    <>
      <PageTitle title="Calculations" text="Every estimate made with the construction calculator, newest first." />
      {process.env.GEMINI_API_KEY ? null : (
        <p className="mb-6 rounded-xl border border-cream-border bg-cream p-4 text-[15px] leading-6">
          Voice input is hidden on the website. To turn it on, add GEMINI_API_KEY to the server’s environment variables and restart the website.
        </p>
      )}
      {items.length === 0 ? (
        <p className="rounded-xl border border-black/10 bg-white p-6 text-[15px] text-slate">No estimates yet. They appear here as soon as a visitor calculates one.</p>
      ) : (
        <ul className="divide-y divide-black/10 overflow-hidden rounded-xl border border-black/10 bg-white">
          {items.map((item) => (
            <li key={item.id}>
              <Link href={`/admin/calculations/${item.id}`} className="flex items-center gap-4 px-5 py-3.5 transition hover:bg-black/[0.03]">
                <span className="min-w-0 grow">
                  <span className="block text-[16px] font-semibold text-ink">{formatRupees(item.total)}</span>
                  {item.lead && <span className="block text-[14px] text-ink">{[item.lead.name, item.lead.phone].filter(Boolean).join(", ")}</span>}
                  <span className="block text-[14px] text-slate">
                    {formatNumber(item.totalArea)} sq.ft, {floorLabel(item.floors)}, {item.package}
                  </span>
                  <span className="block text-[13px] text-slate-light">
                    {formatDate.format(item.createdAt)}, {item.method === "voice" ? "voice input" : "manual input"}
                  </span>
                  {item.transcript && (
                    <span className="mt-2 grid gap-1 text-[14px] leading-5 text-slate">
                      <span className="line-clamp-2">Said: “{item.transcript}”</span>
                      {item.english && !sameText(item.english, item.transcript) && <span className="line-clamp-2">In English: “{item.english}”</span>}
                    </span>
                  )}
                </span>
                <ChevronRight aria-hidden className="size-4 text-slate" />
              </Link>
            </li>
          ))}
        </ul>
      )}
      {pages > 1 && (
        <nav aria-label="Pages" className="mt-5 flex items-center gap-3">
          {page > 1 && <Link href={`/admin/calculations?page=${page - 1}`} className={secondaryButton}>Newer</Link>}
          <span className="text-[14px] text-slate">Page {page} of {pages}</span>
          {page < pages && <Link href={`/admin/calculations?page=${page + 1}`} className={secondaryButton}>Older</Link>}
        </nav>
      )}
    </>
  );
}

export default function CalculationsPage({ searchParams }: Props) {
  return (
    <Suspense fallback={<p className="text-slate">Loading…</p>}>
      <Calculations searchParams={searchParams} />
    </Suspense>
  );
}
