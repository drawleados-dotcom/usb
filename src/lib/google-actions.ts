"use server";

import { updateTag } from "next/cache";
import { requireAdmin } from "@/lib/auth/session";
import { GOOGLE_TAG, readGoogleSettings, testGoogle, writeGoogleSettings } from "./google-reviews";

export type GoogleState = { error?: string; success?: string };

export async function saveGoogle(_: GoogleState, form: FormData): Promise<GoogleState> {
  await requireAdmin();
  const read = (name: string) => String(form.get(name) ?? "").trim().slice(0, 300);
  const current = readGoogleSettings();
  const dailyLimit = Number(read("dailyLimit"));
  const placeId = read("placeId");
  if (!/^[\w-]{10,}$/.test(placeId)) return { error: "Enter a valid Google place ID." };
  if (!Number.isInteger(dailyLimit) || dailyLimit < 1 || dailyLimit > 10_000) return { error: "The daily limit must be from 1 to 10,000." };

  // The saved key is never shown, so an empty box means "keep it".
  const apiKey = form.get("removeKey") === "yes" ? "" : read("apiKey") || current.apiKey;
  const live = form.get("live") === "yes";
  writeGoogleSettings({ live, apiKey, placeId, dailyLimit });
  updateTag(GOOGLE_TAG);

  if (!live) return { success: "Saved. The website shows the reviews typed below." };
  if (!apiKey) return { success: "Saved. Add an API key to show live reviews. Until then the website shows the reviews typed below." };
  const result = await testGoogle(apiKey, placeId);
  if ("error" in result) return { error: `Saved, but Google answered: ${result.error}` };
  return { success: `Saved and connected to ${result.name}: ${result.rating} stars from ${result.total.toLocaleString("en-IN")} reviews.` };
}
