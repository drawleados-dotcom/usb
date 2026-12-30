import { fail, fromOtherSite, ok, rateLimiter, readJson } from "@/lib/api";
import { calculatorConfig } from "@/lib/calculator/config";
import { calculate, validateInput } from "@/lib/calculator/engine";
import { findCorrections } from "@/lib/calculator/extract";
import { readInput } from "@/lib/calculator/request";
import { insertCalculation, leadOfVisitor, listCalculations, readVoice } from "@/lib/calculator/store";
import { readVisitor } from "@/lib/calculator/visitor";
import { getContent } from "@/lib/content/store";

const MAX_LISTED = 20;
const tooMany = rateLimiter(40, 5000);

/** The visitor's own calculations, newest first. */
export async function GET(request: Request) {
  if (fromOtherSite(request)) return fail("This can only be used from our website.", 403);
  const visitor = await readVisitor();
  try {
    return ok({ calculations: visitor ? listCalculations(visitor, MAX_LISTED) : [] });
  } catch (error) {
    console.error("Reading calculations failed", error);
    return fail("Your previous estimates couldn’t be loaded.", 503);
  }
}

/** Checks, calculates and saves. Manual and voice inputs both end here. */
export async function POST(request: Request) {
  if (fromOtherSite(request)) return fail("This can only be used from our website.", 403);
  const body = await readJson(request);
  if (!body) return fail("Your details couldn’t be read. Please try again.", 400);

  const rates = calculatorConfig(await getContent());
  const { input, errors, valid } = validateInput(rates, readInput(body.input));
  if (!valid) return fail("Please check the highlighted details.", 422, { errors });

  const result = calculate(rates, input);
  // The page may have been open since before the rates changed.
  if (typeof body.expectedTotal === "number" && Math.abs(body.expectedTotal - result.total) > 1)
    return fail("Our rates were updated while this page was open. Reload the page to get the new estimate.", 409);
  if (tooMany(request)) return fail("Too many estimates were saved. Please wait a few minutes.", 429);

  try {
    const visitor = await readVisitor();
    const leadId = visitor && leadOfVisitor(visitor);
    if (!visitor || !leadId) return fail("Enter your details to see your estimate.", 428);
    const voice = typeof body.voiceId === "string" ? readVoice(body.voiceId, visitor) : null;
    if (body.voiceId && !voice?.extraction) return fail("That recording wasn’t found. Please record again.", 404);
    const corrections = voice?.extraction ? findCorrections(rates, voice.extraction, input) : null;
    const saved = insertCalculation({ visitor, leadId, rates, input, result, voice, corrections });
    return ok({ ...saved, input, result }, 201);
  } catch (error) {
    console.error("Saving the calculation failed", error);
    return fail("Your estimate couldn’t be saved.", 503);
  }
}
