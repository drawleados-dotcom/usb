"use client";

import { useActionState } from "react";
import { addLead, saveLead, type ActionState } from "@/lib/leads/actions";
import { leadStatuses } from "@/lib/leads/statuses";
import { Input, Notice, inputClass, primaryButton } from "./form";

type Source = { id: number; name: string };
const initial: ActionState = {};
const labelClass = "mb-1.5 block text-[14px] font-medium text-ink";

function SourceSelect({ sources, value }: { sources: Source[]; value: string }) {
  return (
    <div>
      <label htmlFor="source" className={labelClass}>Source</label>
      <select id="source" name="source" key={value} defaultValue={value} className={inputClass}>
        <option value="">Not set</option>
        {sources.map((source) => (
          <option key={source.id} value={source.id}>{source.name}</option>
        ))}
      </select>
    </div>
  );
}

export function AddLeadForm({ sources }: { sources: Source[] }) {
  const [state, action, pending] = useActionState(addLead, initial);
  const { values = {} } = state;
  return (
    <form action={action} className="grid gap-5 md:grid-cols-2">
      <Input id="name" name="name" label="Name" defaultValue={values.name} required />
      <Input id="phone" name="phone" type="tel" label="Phone" defaultValue={values.phone} />
      <Input id="email" name="email" type="email" label="Email" defaultValue={values.email} />
      <SourceSelect sources={sources} value={values.source ?? ""} />
      <div className="md:col-span-2">
        <label htmlFor="message" className={labelClass}>What they need</label>
        <textarea id="message" name="message" rows={4} maxLength={3000} defaultValue={values.message} className={inputClass} />
      </div>
      <div className="grid gap-4 md:col-span-2">
        {state.error && <Notice tone="error">{state.error}</Notice>}
        <button disabled={pending} className={`${primaryButton} justify-self-start`}>{pending ? "Adding…" : "Add lead"}</button>
      </div>
    </form>
  );
}

export function LeadStatusForm({ id, status, sourceId, notes, sources }: { id: number; status: string; sourceId: number | null; notes: string; sources: Source[] }) {
  const [state, action, pending] = useActionState(saveLead.bind(null, id), initial);
  return (
    <form action={action} className="grid gap-5">
      <div>
        <label htmlFor="status" className={labelClass}>Status</label>
        <select id="status" name="status" key={status} defaultValue={status} className={inputClass}>
          {leadStatuses.map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
      </div>
      <SourceSelect sources={sources} value={String(sourceId ?? "")} />
      <div>
        <label htmlFor="notes" className={labelClass}>Notes</label>
        <textarea id="notes" name="notes" key={notes} rows={6} maxLength={5000} defaultValue={notes} placeholder="Only you can see these" className={inputClass} />
      </div>
      {state.error && <Notice tone="error">{state.error}</Notice>}
      {state.success && <Notice tone="success">{state.success}</Notice>}
      <button disabled={pending} className={`${primaryButton} justify-self-start`}>{pending ? "Saving…" : "Save"}</button>
    </form>
  );
}
