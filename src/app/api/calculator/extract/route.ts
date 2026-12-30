import { fail, fromOtherSite, ok, rateLimiter, readJson } from "@/lib/api";
import { calculatorConfig } from "@/lib/calculator/config";
import { extractionInstructions, extractionSchema, foundNothing, readExtraction } from "@/lib/calculator/extract";
import { readVoice, saveExtraction } from "@/lib/calculator/store";
import { readVisitor } from "@/lib/calculator/visitor";
import { getContent } from "@/lib/content/store";
import { VoiceError, extractJson } from "@/lib/voice/gemini";

const BUSY = "Voice input is busy right now. Please wait a few minutes, or enter the details manually.";
const MAX_TEXT = 2000;
const tooMany = rateLimiter(20, 2 * (Number(process.env.VOICE_DAILY_LIMIT) || 200));

/** Finds calculator values in a transcript. `text` is the visitor's edited version, if they changed it. */
export async function POST(request: Request) {
  if (fromOtherSite(request)) return fail("This can only be used from our website.", 403);
  const body = await readJson(request);
  const visitor = await readVisitor();
  const voice = visitor && typeof body?.id === "string" ? readVoice(body.id, visitor) : null;
  if (!voice) return fail("That recording wasn’t found. Please record again.", 404);

  const text = typeof body?.text === "string" ? body.text.trim() : voice.transcript;
  if (!text) return fail("Type or record your requirements first.", 422);
  if (text.length > MAX_TEXT) return fail(`Keep the text under ${MAX_TEXT} characters.`, 422);
  if (tooMany(request)) return fail(BUSY, 429);

  const config = calculatorConfig(await getContent());
  let extraction;
  try {
    extraction = readExtraction(
      config,
      await extractJson(extractionSchema(config), extractionInstructions(config), text),
      text,
    );
  } catch (error) {
    console.error("Extraction failed:", error instanceof Error ? error.message : error);
    if (error instanceof VoiceError && error.kind === "busy") return fail(BUSY, 429);
    return fail("We couldn’t read the details right now. Try again, or enter them manually.", 502);
  }

  try {
    saveExtraction(voice.id, text === voice.transcript ? null : text, extraction);
  } catch (error) {
    console.error("Saving the extracted values failed", error);
    return fail("The details couldn’t be saved. Please try again.", 503);
  }
  return ok({ id: voice.id, transcript: voice.transcript, text, extraction, understood: !foundNothing(extraction) });
}
