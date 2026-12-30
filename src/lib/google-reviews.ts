import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { db, hasDb } from "@/lib/db";

export const GOOGLE_TAG = "google";

export type GoogleSettings = { live: boolean; apiKey: string; placeId: string; dailyLimit: number };

/**
 * Set in the admin panel. The environment variables fill in whatever is not set there.
 * The default place is "Urbanspace Builders" on Google Maps.
 * Google bills each lookup after the first 1,000 a month, so 30 a day stays free.
 */
export function readGoogleSettings(): GoogleSettings {
  const row = hasDb() ? db().prepare("SELECT value FROM settings WHERE key = 'google'").get() : undefined;
  const saved: Partial<GoogleSettings> = row ? JSON.parse(String(row.value)) : {};
  return {
    live: saved.live ?? true,
    apiKey: saved.apiKey || process.env.GOOGLE_PLACES_API_KEY || "",
    placeId: saved.placeId || process.env.GOOGLE_PLACE_ID || "ChIJmegpCrdfUjoRx2gr6--ykzg",
    dailyLimit: saved.dailyLimit || Number(process.env.GOOGLE_REVIEWS_DAILY_LIMIT) || 30,
  };
}

export const writeGoogleSettings = (settings: GoogleSettings) =>
  db()
    .prepare("INSERT INTO settings (key, value) VALUES ('google', ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value")
    .run(JSON.stringify(settings));

/** Works without an API key. */
const reviewsUrl = (placeId: string) => `https://search.google.com/local/reviews?placeid=${encodeURIComponent(placeId)}`;

/** Rechecked every minute, so a key added after the build is picked up without a rebuild. Never returns the key. */
export async function getGoogleStatus() {
  "use cache";
  cacheTag(GOOGLE_TAG);
  cacheLife("minutes");
  const { live, apiKey, placeId } = readGoogleSettings();
  return { live: live && Boolean(apiKey), url: reviewsUrl(placeId) };
}

export type GoogleReview = {
  id: string;
  author: string;
  authorUrl?: string;
  photo?: string;
  rating: number;
  when: string;
  text: string;
  url: string;
};
export type GoogleReviews = { rating: number; total: number; url: string; reviews: GoogleReview[] };

type Place = {
  rating?: number;
  userRatingCount?: number;
  googleMapsLinks?: { reviewsUri?: string };
  reviews?: {
    name: string;
    rating?: number;
    relativePublishTimeDescription?: string;
    text?: { text?: string };
    originalText?: { text?: string };
    authorAttribution?: { displayName?: string; uri?: string; photoUri?: string };
    googleMapsUri?: string;
  }[];
};

/** The count restarts with the server. */
const usage = { day: "", count: 0 };

function withinLimit(limit: number) {
  const day = new Date().toISOString().slice(0, 10);
  if (usage.day !== day) Object.assign(usage, { day, count: 0 });
  return ++usage.count <= limit;
}

/** Google's terms don't allow storing reviews, so this must never be cached. */
export async function fetchGoogleReviews(): Promise<GoogleReviews | null> {
  const { live, apiKey, placeId, dailyLimit } = readGoogleSettings();
  if (!live || !apiKey || !withinLimit(dailyLimit)) return null;
  try {
    const response = await fetch(`https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}?languageCode=en`, {
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
      headers: {
        "X-Goog-Api-Key": apiKey,
        "X-Goog-FieldMask": "rating,userRatingCount,reviews,googleMapsLinks.reviewsUri",
      },
    });
    if (!response.ok) {
      console.error("Google reviews failed:", response.status, (await response.text()).slice(0, 300));
      return null;
    }
    const place: Place = await response.json();
    const url = place.googleMapsLinks?.reviewsUri ?? reviewsUrl(placeId);
    const reviews = (place.reviews ?? []).map((review) => ({
      id: review.name,
      author: review.authorAttribution?.displayName ?? "Google user",
      authorUrl: review.authorAttribution?.uri,
      photo: review.authorAttribution?.photoUri,
      rating: review.rating ?? 0,
      when: review.relativePublishTimeDescription ?? "",
      text: review.text?.text ?? review.originalText?.text ?? "",
      url: review.googleMapsUri ?? url,
    }));
    return reviews.length ? { rating: place.rating ?? 0, total: place.userRatingCount ?? 0, url, reviews } : null;
  } catch (error) {
    console.error("Google reviews failed:", error instanceof Error ? error.message : error);
    return null;
  }
}

/** Checks the key and place. Counts as one lookup. */
export async function testGoogle(apiKey: string, placeId: string): Promise<{ error: string } | { name: string; rating: number; total: number }> {
  try {
    const response = await fetch(`https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}?languageCode=en`, {
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
      headers: { "X-Goog-Api-Key": apiKey, "X-Goog-FieldMask": "displayName,rating,userRatingCount" },
    });
    const data = await response.json();
    if (!response.ok) return { error: String(data.error?.message ?? `error ${response.status}`) };
    return { name: String(data.displayName?.text ?? "your business"), rating: Number(data.rating ?? 0), total: Number(data.userRatingCount ?? 0) };
  } catch {
    return { error: "no reply. Check the server's internet connection." };
  }
}
