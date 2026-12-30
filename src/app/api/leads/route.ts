import { getContent } from "@/lib/content/store";
import { readSubmission } from "@/lib/leads/form";
import { matchSource, type Visit } from "@/lib/leads/sources";
import { insertLead, listSources } from "@/lib/leads/store";

const MAX_BODY = 20_000;
const WINDOW_MS = 10 * 60_000;
const MAX_PER_VISITOR = 5;
const MAX_TOTAL = 200;

/** Recent sends by visitor address, kept in memory only. */
const recent = new Map<string, number[]>();

function tooMany(address: string) {
  const now = Date.now();
  let total = 0;
  for (const [key, times] of recent) {
    const kept = times.filter((time) => now - time < WINDOW_MS);
    if (kept.length) recent.set(key, kept);
    else recent.delete(key);
    total += kept.length;
  }
  const mine = recent.get(address) ?? [];
  if (mine.length >= MAX_PER_VISITOR || total >= MAX_TOTAL) return true;
  recent.set(address, [...mine, now]);
  return false;
}

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null;
const short = (value: unknown, max = 100) => (typeof value === "string" ? value.trim().slice(0, max) : "");
const fail = (error: string, status: number, errors?: Record<string, string>) => Response.json({ error, errors }, { status });

/** A plain address rather than a server action, so a page opened before an update can still send. */
export async function POST(request: Request) {
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return fail("This form can only be sent from our website.", 403);

  const body = await request.text();
  let data: unknown;
  try {
    data = body.length <= MAX_BODY ? JSON.parse(body) : null;
  } catch {
    data = null;
  }
  if (!isObject(data)) return fail("Your details couldn’t be read. Please try again.", 400);

  const content = await getContent();
  const form = data.form === "popup" ? "popup" : "contact";
  const success = Response.json({ message: (form === "popup" ? content.popup : content.contactForm).success });
  // Visitors never see this field, so only bots fill it in.
  if (short(data.website)) return success;

  const { lead, errors } = readSubmission(
    form === "popup" ? content.popupFields : content.contactFields,
    isObject(data.values) ? data.values : {},
  );
  if (Object.keys(errors).length) return fail("Please check the highlighted fields.", 422, errors);

  const address = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (tooMany(address)) return fail("Too many enquiries were sent. Please wait a few minutes and try again.", 429);

  const raw = isObject(data.visit) ? data.visit : {};
  const visit: Visit = {
    source: short(raw.source),
    medium: short(raw.medium),
    campaign: short(raw.campaign),
    click: short(raw.click),
    referrer: short(raw.referrer),
  };
  insertLead(lead, { form, page: short(data.page, 200), sourceId: matchSource(listSources(), visit), visit });
  return success;
}
