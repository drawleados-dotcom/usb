import { Suspense } from "react";
import { Sidebar } from "@/components/admin/sidebar";
import { requireAdmin } from "@/lib/auth/session";
import { countLeads } from "@/lib/leads/store";

// Every admin page checks the sign-in first and may redirect, so it can't render instantly.
export const instant = false;

async function Panel({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  return (
    <>
      <Sidebar email={admin.email} newLeads={countLeads({ status: "new" })} />
      <main className="mx-auto max-w-[1040px] px-5 pt-8 pb-4 md:px-8">{children}</main>
    </>
  );
}

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-[#f7f7f8] lg:pl-64">
      <Suspense fallback={<p className="p-8 text-slate">Loading…</p>}>
        <Panel>{children}</Panel>
      </Suspense>
    </div>
  );
}
