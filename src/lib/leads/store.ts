import "server-only";
import { db } from "@/lib/db";
import type { Submission } from "./form";
import type { SourceRule, Visit } from "./sources";

export type LeadSource = SourceRule & { name: string; total: number; won: number };
export type Lead = Submission & {
  id: number;
  createdAt: number;
  status: string;
  notes: string;
  form: string;
  page: string;
  sourceId: number | null;
  source: string;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  referrer: string;
};
export type LeadFilter = { status?: string; source?: number; search?: string };

const toLead = (row: Record<string, unknown>): Lead => ({
  id: Number(row.id),
  createdAt: Number(row.created_at),
  status: String(row.status),
  name: String(row.name),
  phone: String(row.phone),
  email: String(row.email),
  message: String(row.message),
  answers: JSON.parse(String(row.answers)),
  notes: String(row.notes),
  form: String(row.form),
  page: String(row.page),
  sourceId: row.source_id === null ? null : Number(row.source_id),
  source: String(row.source ?? "Not set"),
  utmSource: String(row.utm_source),
  utmMedium: String(row.utm_medium),
  utmCampaign: String(row.utm_campaign),
  referrer: String(row.referrer),
});

const FROM = "FROM leads LEFT JOIN lead_sources ON lead_sources.id = leads.source_id";
const SELECT = `SELECT leads.*, lead_sources.name AS source ${FROM}`;

function where({ status, source, search }: LeadFilter) {
  const parts: string[] = [];
  const values: (string | number)[] = [];
  if (status) {
    parts.push("leads.status = ?");
    values.push(status);
  }
  if (source) {
    parts.push("leads.source_id = ?");
    values.push(source);
  }
  if (search) {
    parts.push("instr(lower(leads.name || ' ' || leads.phone || ' ' || leads.email || ' ' || leads.message || ' ' || leads.notes), ?) > 0");
    values.push(search.toLowerCase());
  }
  return { sql: parts.length ? `WHERE ${parts.join(" AND ")}` : "", values };
}

export function listLeads(filter: LeadFilter, limit = -1, offset = 0) {
  const { sql, values } = where(filter);
  return db().prepare(`${SELECT} ${sql} ORDER BY leads.created_at DESC, leads.id DESC LIMIT ? OFFSET ?`).all(...values, limit, offset).map(toLead);
}

export function countLeads(filter: LeadFilter = {}) {
  const { sql, values } = where(filter);
  return Number(db().prepare(`SELECT count(*) AS total ${FROM} ${sql}`).get(...values)!.total);
}

export function readLead(id: number) {
  const row = db().prepare(`${SELECT} WHERE leads.id = ?`).get(id);
  return row ? toLead(row) : null;
}

export function insertLead(lead: Submission, details: { form: string; page: string; sourceId: number | null; visit?: Visit }) {
  const { visit } = details;
  const { lastInsertRowid } = db()
    .prepare(
      `INSERT INTO leads (created_at, status, name, phone, email, message, answers, notes, form, page, source_id, utm_source, utm_medium, utm_campaign, referrer)
       VALUES (?, 'new', ?, ?, ?, ?, ?, '', ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      Date.now(), lead.name, lead.phone, lead.email, lead.message, JSON.stringify(lead.answers), details.form, details.page,
      details.sourceId, visit?.source ?? "", visit?.medium ?? "", visit?.campaign ?? "", visit?.referrer ?? "",
    );
  return Number(lastInsertRowid);
}

export const updateLead = (id: number, status: string, sourceId: number | null, notes: string) =>
  db().prepare("UPDATE leads SET status = ?, source_id = ?, notes = ? WHERE id = ?").run(status, sourceId, notes, id);

export const removeLead = (id: number) => db().prepare("DELETE FROM leads WHERE id = ?").run(id);

export const listSources = (): LeadSource[] =>
  db()
    .prepare(
      `SELECT lead_sources.*, count(leads.id) AS total, count(CASE WHEN leads.status = 'won' THEN 1 END) AS won
       FROM lead_sources LEFT JOIN leads ON leads.source_id = lead_sources.id GROUP BY lead_sources.id ORDER BY lead_sources.id`,
    )
    .all()
    .map((row) => ({
      id: Number(row.id),
      name: String(row.name),
      terms: String(row.terms),
      fixed: row.fixed === null ? null : String(row.fixed),
      total: Number(row.total),
      won: Number(row.won),
    }));
