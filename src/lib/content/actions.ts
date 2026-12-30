"use server";

import { updateTag } from "next/cache";
import { getAdmin, SIGNED_OUT } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { findPanel } from "./panels";
import { validateSection, type FieldErrors } from "./schema";
import { CONTENT_TAG, writeSection } from "./store";

/** Saves every part of a screen, or none of them. `errors` has one entry for each part. */
export async function savePanel(path: string, values: unknown[]): Promise<{ error?: string; errors?: FieldErrors[] }> {
  if (!(await getAdmin())) return { error: SIGNED_OUT };
  const panel = findPanel(path);
  if (!panel || !Array.isArray(values)) return { error: "Unknown section." };

  const results = panel.parts.map((part, i) => validateSection(part, values[i]));
  const errors = results.map((result) => result.errors);
  if (errors.some((part) => Object.keys(part).length))
    return { error: errors.find((part) => part._)?._ ?? "Fix the highlighted fields, then save again.", errors };

  db().exec("BEGIN IMMEDIATE");
  try {
    panel.parts.forEach((part, i) => writeSection(part.key, results[i].value));
    db().exec("COMMIT");
  } catch (error) {
    db().exec("ROLLBACK");
    throw error;
  }
  updateTag(CONTENT_TAG);
  return {};
}
