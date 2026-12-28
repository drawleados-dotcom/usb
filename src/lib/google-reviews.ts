import "server-only";
import { cacheLife } from "next/cache";

/** "Urbanspace Builders" on Google Maps. GOOGLE_PLACE_ID can point to another listing. */
const PLACE_ID = process.env.GOOGLE_PLACE_ID || "ChIJmegpCrdfUjoRx2gr6--ykzg";

/** Works without an API key. */
export const googleReviewsUrl = `https://search.google.com/local/reviews?placeid=${PLACE_ID}`;

/** Rechecked every minute, so a key added after the build is picked up without a rebuild. */
export async function hasGoogleKey() {
  "use cache";
  cacheLife("minutes");
  return Boolean(process.env.GOOGLE_PLACES_API_KEY);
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

/**
 * Google bills each lookup after the first 1,000 a month, so 30 a day stays free.
 * Raise GOOGLE_REVIEWS_DAILY_LIMIT to serve more visitors. The count restarts with the server.
 */
const DAILY_LIMIT = Number(process.env.GOOGLE_REVIEWS_DAILY_LIMIT) || 30;
const usage = { day: "", count: 0 };

function withinLimit() {
  const day = new Date().toISOString().slice(0, 10);
  if (usage.day !== day) Object.assign(usage, { day, count: 0 });
  return ++usage.count <= DAILY_LIMIT;
}

/** Google's terms don't allow storing reviews, so this must never be cached. */
export async function fetchGoogleReviews(): Promise<GoogleReviews | null> {
  const key = process.env.GOOGLE_PLACES_API_KEY;
  if (!key || !withinLimit()) return null;
  try {
    const response = await fetch(`https://places.googleapis.com/v1/places/${PLACE_ID}?languageCode=en`, {
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
      headers: {
        "X-Goog-Api-Key": key,
        "X-Goog-FieldMask": "rating,userRatingCount,reviews,googleMapsLinks.reviewsUri",
      },
    });
    if (!response.ok) {
      console.error("Google reviews failed:", response.status, (await response.text()).slice(0, 300));
      return null;
    }
    const place: Place = await response.json();
    const url = place.googleMapsLinks?.reviewsUri ?? googleReviewsUrl;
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
