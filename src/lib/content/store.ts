import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { db, hasDb } from "@/lib/db";
import { defaultContent, type Content, type SectionKey } from "./defaults";

export const CONTENT_TAG = "content";

export function readContent(): Content {
  const content: Record<string, unknown> = { ...defaultContent };
  if (!hasDb()) return content as Content;
  for (const row of db().prepare("SELECT key, value FROM content").all()) {
    const key = String(row.key);
    if (!(key in defaultContent)) continue;
    const saved = JSON.parse(String(row.value));
    // Fields added after a save fall back to their default.
    content[key] = Array.isArray(saved) ? saved : { ...defaultContent[key as "text"], ...saved };
  }
  return content as Content;
}

/** Cached for the public page. Saving in the admin panel refreshes it at once. */
export async function getContent() {
  "use cache";
  cacheTag(CONTENT_TAG);
  cacheLife("minutes");
  return readContent();
}

export function writeSection(key: SectionKey, value: unknown) {
  db()
    .prepare(
      `INSERT INTO content (key, value, updated_at) VALUES (?, ?, ?)
       ON CONFLICT (key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
    )
    .run(key, JSON.stringify(value), Date.now());
}

export function readUpdateTimes(): Partial<Record<SectionKey, number>> {
  return Object.fromEntries(
    db().prepare("SELECT key, updated_at FROM content").all().map((row) => [row.key, row.updated_at]),
  );
}
