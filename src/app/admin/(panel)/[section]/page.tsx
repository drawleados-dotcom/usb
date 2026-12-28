import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Editor } from "@/components/admin/editor";
import { PageTitle } from "@/components/admin/page-title";
import { requireAdmin } from "@/lib/auth/session";
import { findSection } from "@/lib/content/schema";
import { readContent } from "@/lib/content/store";

// Every admin page checks the sign-in first and may redirect, so it can't render instantly.
export const instant = false;

type Props = PageProps<"/admin/[section]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: findSection((await params).section)?.title };
}

async function SectionEditor({ params }: Pick<Props, "params">) {
  await requireAdmin();
  const section = findSection((await params).section);
  if (!section) notFound();
  return (
    <>
      <PageTitle title={section.title} text={section.description} />
      <Editor key={section.key} section={section} initial={readContent()[section.key]} />
    </>
  );
}

export default function SectionPage({ params }: Props) {
  return (
    <Suspense fallback={<p className="text-slate">Loading…</p>}>
      <SectionEditor params={params} />
    </Suspense>
  );
}
