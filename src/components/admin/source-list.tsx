"use client";

import { Copy, Pencil, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useActionState, useState } from "react";
import { deleteSource, saveSource, type ActionState } from "@/lib/leads/actions";
import { splitTerms } from "@/lib/leads/sources";
import type { LeadSource } from "@/lib/leads/store";
import { cn } from "@/lib/utils";
import { ConfirmButton } from "./confirm-button";
import { Input, Notice, inputClass, primaryButton } from "./form";
import { Modal } from "./modal";

const iconButton = "flex size-10 items-center justify-center rounded-lg text-slate transition hover:bg-black/5";
const fixedNotes: Record<string, string> = {
  direct: "Visitors who typed your address or used a bookmark.",
  other: "Links and websites that match no other source.",
};

function SourceForm({ source, onDone }: { source: LeadSource | null; onDone: () => void }) {
  const [state, action, pending] = useActionState(async (previous: ActionState, form: FormData) => {
    const result = await saveSource(source?.id ?? null, previous, form);
    if (result.success) onDone();
    return result;
  }, {});
  const values = state.values ?? { name: source?.name ?? "", terms: source?.terms ?? "" };
  return (
    <form action={action} className="grid gap-5">
      <Input id="source-name" name="name" label="Name" maxLength={40} defaultValue={values.name} required />
      {!source?.fixed && (
        <div>
          <label htmlFor="source-terms" className="mb-1.5 block text-[14px] font-medium text-ink">
            Matches <span className="font-normal text-slate-light">(optional)</span>
          </label>
          <textarea id="source-terms" name="terms" rows={3} maxLength={500} defaultValue={values.terms} aria-describedby="source-terms-note" className={inputClass} />
          <p id="source-terms-note" className="mt-1.5 text-[13px] leading-5 text-slate-light">
            Link names (utm_source) or websites, separated by commas. For example: newsletter, justdial.com
          </p>
        </div>
      )}
      {state.error && <Notice tone="error">{state.error}</Notice>}
      <button disabled={pending} className={`${primaryButton} justify-self-start`}>{pending ? "Saving…" : source ? "Save" : "Add source"}</button>
    </form>
  );
}

export function SourceList({ sources, siteUrl }: { sources: LeadSource[]; siteUrl: string | null }) {
  const [editing, setEditing] = useState<LeadSource | "new" | null>(null);
  const [copied, setCopied] = useState<number | null>(null);

  async function copy(source: LeadSource, name: string) {
    await navigator.clipboard.writeText(`${siteUrl ?? location.origin}/?utm_source=${encodeURIComponent(name)}`);
    setCopied(source.id);
  }

  return (
    <>
      <button type="button" onClick={() => setEditing("new")} className={cn(primaryButton, "mb-5")}>
        <Plus className="size-4" />
        Add source
      </button>
      <ul className="divide-y divide-black/10 rounded-xl border border-black/10 bg-white">
        {sources.map((source) => {
          // Website names only match visitors who click through from there.
          const linkName = splitTerms(source.terms).find((term) => !term.includes("."));
          return (
            <li key={source.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3">
              <div className="min-w-0 grow basis-56">
                <p className="text-[15px] font-medium text-ink">{source.name}</p>
                <p className="text-[13px] break-words text-slate-light">
                  {source.fixed ? fixedNotes[source.fixed] : source.terms ? `Matches ${source.terms}` : "Chosen by hand"}
                </p>
              </div>
              <Link href={`/admin/leads?source=${source.id}`} className="text-[14px] text-slate underline-offset-2 hover:underline">
                {source.total === 1 ? "1 lead" : `${source.total} leads`}
                {source.won > 0 && `, ${source.won} won`}
              </Link>
              <div className="flex w-[196px] items-center justify-end">
                {linkName && (
                  <button type="button" onClick={() => copy(source, linkName)} className="flex h-10 items-center gap-2 rounded-lg px-2.5 text-[14px] text-slate transition hover:bg-black/5">
                    <Copy className="size-4" />
                    <span aria-live="polite">{copied === source.id ? "Copied" : "Copy link"}</span>
                  </button>
                )}
                <button type="button" aria-label={`Edit ${source.name}`} onClick={() => setEditing(source)} className={iconButton}>
                  <Pencil className="size-4" />
                </button>
                {source.fixed ? (
                  <span className="size-10" />
                ) : (
                  <ConfirmButton
                    title={`Delete ${source.name}?`}
                    text={source.total ? "Its leads stay, but they will have no source." : "New leads will no longer get this source."}
                    label="Delete source"
                    ariaLabel={`Delete ${source.name}`}
                    action={deleteSource.bind(null, source.id)}
                    className={cn(iconButton, "hover:bg-red-50 hover:text-red-700")}
                  >
                    <Trash2 className="size-4" />
                  </ConfirmButton>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      <Modal open={editing !== null} onClose={() => setEditing(null)} title={editing === "new" ? "Add source" : "Edit source"}>
        <SourceForm source={editing === "new" ? null : editing} onDone={() => setEditing(null)} />
      </Modal>
    </>
  );
}
