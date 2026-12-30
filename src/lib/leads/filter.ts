import { leadStatuses } from "./statuses";
import type { LeadFilter } from "./store";

type Params = Record<string, string | string[] | undefined>;

/** Reads the filters in an address. `query` holds only the ones in use. */
export function readLeadFilter(params: Params) {
  const get = (name: string) => {
    const value = params[name];
    return typeof value === "string" ? value.trim().slice(0, 100) : "";
  };
  const status = leadStatuses.find((option) => option.value === get("status"))?.value;
  const source = Number(get("source"));
  const filter: LeadFilter = { status, source: Number.isInteger(source) && source > 0 ? source : undefined, search: get("search") || undefined };
  const query = new URLSearchParams();
  for (const [name, value] of Object.entries(filter)) if (value) query.set(name, String(value));
  return { filter, query };
}
