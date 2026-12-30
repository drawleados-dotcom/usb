import { fail, fromOtherSite, ok, rateLimiter } from "@/lib/api";
import { insertVoice } from "@/lib/calculator/store";
import { ensureVisitor } from "@/lib/calculator/visitor";
import { calculatorConfig } from "@/lib/calculator/config";
import { getContent } from "@/lib/content/store";
import { VoiceError, audioType, transcribe } from "@/lib/voice/gemini";
import { readLanguage, type VoiceLanguage } from "@/lib/voice/languages";

const BUSY = "Voice input is busy right now. Please wait a few minutes, or enter the details manually.";
const MAX_AUDIO = 3 * 1024 * 1024;
const tooMany = rateLimiter(10, Number(process.env.VOICE_DAILY_LIMIT) || 200);

/** Recording in, text out. The audio is never stored. */
export async function POST(request: Request) {
  if (fromOtherSite(request)) return fail("This can only be used from our website.", 403);
  if (Number(request.headers.get("content-length")) > MAX_AUDIO + 10_000) return fail("The recording is too long. Keep it under a minute.", 413);

  let audio: FormDataEntryValue | null = null;
  let language: VoiceLanguage = "en";
  try {
    const form = await request.formData();
    audio = form.get("audio");
    language = readLanguage(form.get("language"));
  } catch {}
  if (!(audio instanceof File)) return fail("No recording was received. Please try again.", 400);
  if (!audioType(audio.type)) return fail("This audio format isn’t supported. Try another browser, or enter the details manually.", 415);
  if (audio.size > MAX_AUDIO) return fail("The recording is too long. Keep it under a minute.", 413);
  if (audio.size < 1000) return fail("We couldn’t hear anything. Check your microphone and try again.", 422);
  if (tooMany(request)) return fail(BUSY, 429);

  let transcript: string;
  try {
    const { packages, addons } = calculatorConfig(await getContent());
    transcript = await transcribe(audio, language, ["sq.ft", "G+1", "G+2", ...[...packages, ...addons].map((item) => item.name)]);
  } catch (error) {
    console.error("Transcription failed:", error instanceof Error ? error.message : error);
    if (error instanceof VoiceError && error.kind === "busy") return fail(BUSY, 429);
    return error instanceof VoiceError && error.kind === "input"
      ? fail("We couldn’t read that recording. Please try again.", 422)
      : fail("Voice input isn’t working right now. Try again, or enter the details manually.", 502);
  }
  if (!/[\p{L}\p{N}]/u.test(transcript)) return fail("We couldn’t hear any words. Speak a little closer to the microphone and try again.", 422);

  try {
    return ok({ id: insertVoice(await ensureVisitor(), transcript), transcript });
  } catch (error) {
    console.error("Saving the transcript failed", error);
    return fail("Your recording couldn’t be saved. Please try again.", 503);
  }
}
