"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { readSubmission } from "./form";
import { splitTerms } from "./sources";
import { leadStatuses } from "./statuses";
import { insertLead, listSources, readLead, removeLead, updateLead } from "./store";

export type ActionState = { error?: string; success?: string; values?: Record<string, string> };

const read = (form: FormData, name: string, max = 200) => {
  const value = form.get(name);
  return typeof value === "string" ? value.replace(/\r\n/g, "\n").trim().slice(0, max) : "";
};
const readSource = (form: FormData) => {
  const id = Number(read(form, "source"));
  return listSources().some((source) => source.id === id) ? id : null;
};

/** For people who call or walk in. */
export async function addLead(_: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const values = { name: read(form, "name"), phone: read(form, "phone"), email: read(form, "email"), message: read(form, "message", 3000), source: read(form, "source") };
  const { lead, errors } = readSubmission(
    [
      { label: "name", type: "name", required: "yes", options: "" },
      { label: "phone", type: "phone", required: "no", options: "" },
      { label: "email", type: "email", required: "no", options: "" },
      { label: "message", type: "message", required: "no", options: "" },
    ],
    values,
  );
  if (errors.name) return { error: "Enter a name.", values };
  if (errors.phone ?? errors.email) return { error: errors.phone ?? errors.email, values };
  if (!lead.phone && !lead.email) return { error: "Enter a phone number or an email.", values };
  const id = insertLead(lead, { form: "manual", page: "", sourceId: readSource(form) });
  redirect(`/admin/leads/${id}`);
}

export async function saveLead(id: number, _: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  if (!readLead(Number(id))) return { error: "This lead no longer exists." };
  const status = read(form, "status");
  if (!leadStatuses.some((option) => option.value === status)) return { error: "Choose a status." };
  updateLead(Number(id), status, readSource(form), read(form, "notes", 5000));
  refresh();
  return { success: "Saved." };
}

export async function deleteLead(id: number) {
  await requireAdmin();
  removeLead(Number(id));
  redirect("/admin/leads");
}

export async function saveSource(id: number | null, _: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const values = { name: read(form, "name", 40), terms: splitTerms(read(form, "terms", 500)).join(", ") };
  if (!values.name) return { error: "Enter a name.", values };
  const others = listSources().filter((source) => source.id !== id);
  if (others.some((source) => source.name.toLowerCase() === values.name.toLowerCase()))
    return { error: "Another source already has this name.", values };
  for (const term of splitTerms(values.terms)) {
    const owner = others.find((source) => splitTerms(source.terms).includes(term));
    if (owner) return { error: `“${term}” already belongs to ${owner.name}.`, values };
  }
  if (id === null) db().prepare("INSERT INTO lead_sources (name, terms) VALUES (?, ?)").run(values.name, values.terms);
  else db().prepare("UPDATE lead_sources SET name = ?, terms = CASE WHEN fixed IS NULL THEN ? ELSE '' END WHERE id = ?").run(values.name, values.terms, Number(id));
  refresh();
  return { success: id === null ? "Source added." : "Saved." };
}

/** Its leads stay, with no source set. */
export async function deleteSource(id: number) {
  await requireAdmin();
  db().prepare("DELETE FROM lead_sources WHERE id = ? AND fixed IS NULL").run(Number(id));
  refresh();
}
