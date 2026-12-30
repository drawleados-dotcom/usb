import "server-only";

export const noStore = { "Cache-Control": "private, no-store" };

export const fail = (error: string, status: number, extra?: Record<string, unknown>) =>
  Response.json({ error, ...extra }, { status, headers: noStore });

export const ok = (data: unknown, status = 200) => Response.json(data, { status, headers: noStore });

export const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Browsers mark requests from other websites, which are refused. */
export function fromOtherSite(request: Request) {
  const site = request.headers.get("sec-fetch-site");
  return Boolean(site && site !== "same-origin");
}

export async function readJson(request: Request, maxLength = 20_000) {
  const text = await request.text();
  if (text.length > maxLength) return null;
  try {
    const data: unknown = JSON.parse(text);
    return isObject(data) ? data : null;
  } catch {
    return null;
  }
}

const WINDOW_MS = 10 * 60_000;
const DAY_MS = 24 * 60 * 60_000;

/** Limits each visitor per ten minutes, and everyone together per day. Counts restart with the server. */
export function rateLimiter(perVisitor: number, perDay: number) {
  const recent = new Map<string, number[]>();
  let day = { start: 0, count: 0 };

  return (request: Request) => {
    const now = Date.now();
    if (now - day.start > DAY_MS) day = { start: now, count: 0 };
    for (const [key, times] of recent) {
      const kept = times.filter((time) => now - time < WINDOW_MS);
      if (kept.length) recent.set(key, kept);
      else recent.delete(key);
    }
    const address = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
    const mine = recent.get(address) ?? [];
    if (mine.length >= perVisitor || day.count >= perDay) return true;
    recent.set(address, [...mine, now]);
    day.count++;
    return false;
  };
}
