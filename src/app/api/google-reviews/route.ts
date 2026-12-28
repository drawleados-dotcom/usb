import { fetchGoogleReviews } from "@/lib/google-reviews";

const headers = { "Cache-Control": "private, no-store" };

export async function GET(request: Request) {
  // Each lookup can cost money, so only answer our own pages.
  if (request.headers.get("sec-fetch-site") !== "same-origin") return new Response(null, { status: 403, headers });
  const data = await fetchGoogleReviews();
  return data ? Response.json(data, { headers }) : new Response(null, { status: 503, headers });
}
