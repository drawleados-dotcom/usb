import "server-only";
import { cacheLife } from "next/cache";

/** Speech and text understanding with Google Gemini. Nothing here knows about a particular calculator, so others can reuse it. */
const BASE_URL = process.env.GEMINI_BASE_URL || "https://generativelanguage.googleapis.com/v1beta";
/** Keeps the request and answer format fixed when Google changes the API. */
const API_REVISION = "2026-05-20";
const TRANSCRIBE_MODEL = process.env.VOICE_TRANSCRIBE_MODEL || "gemini-transcribe-1";
const EXTRACT_MODEL = process.env.VOICE_EXTRACT_MODEL || "gemini-3.5-flash-lite";
/** Comma separated language codes, such as "en-IN,hi-IN". */
const LANGUAGES = (process.env.VOICE_LANGUAGES || "en-IN").split(",").map((code) => code.trim()).filter(Boolean);

/** What each browser recording type is called by Gemini. Safari's MP4 audio is the M4A format. */
const audioTypes: Record<string, string> = {
  "audio/webm": "audio/webm",
  "audio/mp4": "audio/m4a",
  "audio/x-m4a": "audio/m4a",
  "audio/m4a": "audio/m4a",
  "audio/mpeg": "audio/mpeg",
  "audio/ogg": "audio/ogg",
  "audio/wav": "audio/wav",
};

export const audioType = (type: string) => audioTypes[type.split(";")[0].trim().toLowerCase()];

/** "input": the recording was the problem. "busy": the account's limit is reached. "service": anything else. */
export class VoiceError extends Error {
  constructor(
    readonly kind: "input" | "busy" | "service",
    message: string,
  ) {
    super(message);
  }
}

const apiKey = () => process.env.GEMINI_API_KEY?.trim();

/** Rechecked every minute, so a key added after the build is picked up without a rebuild. */
export async function hasVoiceKey() {
  "use cache";
  cacheLife("minutes");
  return Boolean(apiKey());
}

type Interaction = {
  status?: string;
  steps?: { type: string; content?: { type: string; text?: string }[] }[];
};

async function interact(body: { model: string } & Record<string, unknown>) {
  const key = apiKey();
  if (!key) throw new VoiceError("service", "GEMINI_API_KEY is not set");
  let response: Response;
  try {
    response = await fetch(`${BASE_URL}/interactions`, {
      method: "POST",
      cache: "no-store",
      signal: AbortSignal.timeout(45_000),
      headers: { "Content-Type": "application/json", "x-goog-api-key": key, "Api-Revision": API_REVISION },
      // Google keeps requests for later turns unless told not to.
      body: JSON.stringify({ ...body, store: false }),
    });
  } catch (error) {
    throw new VoiceError("service", `${body.model}: ${error instanceof Error ? error.message : error}`);
  }
  if (!response.ok) {
    const detail = (await response.text()).slice(0, 400);
    // A wrong key is also a 400, and isn't the visitor's fault.
    const kind = response.status === 429 ? "busy" : response.status === 400 && !/api.?key/i.test(detail) ? "input" : "service";
    throw new VoiceError(kind, `${body.model} ${response.status}: ${detail}`);
  }
  const data: Interaction | null = await response.json().catch(() => null);
  if (data?.status !== "completed") throw new VoiceError("service", `${body.model} returned no answer (${data?.status})`);
  return (data.steps ?? [])
    .flatMap((step) => (step.type === "model_output" ? (step.content ?? []) : []))
    .map((part) => (part.type === "text" ? (part.text ?? "") : ""))
    .join("")
    .trim();
}

export async function transcribe(audio: Blob, vocabulary: string[] = []) {
  return interact({
    model: TRANSCRIBE_MODEL,
    input: [{ type: "audio", data: Buffer.from(await audio.arrayBuffer()).toString("base64"), mime_type: audioType(audio.type) }],
    generation_config: { transcription_config: { language_codes: LANGUAGES, custom_vocabulary: vocabulary } },
  });
}

/** Turns text into JSON that follows `schema`. The caller still checks every value. */
export async function extractJson(schema: object, instructions: string, text: string): Promise<unknown> {
  const answer = await interact({
    model: EXTRACT_MODEL,
    system_instruction: instructions,
    input: text,
    generation_config: { thinking_level: "low", max_output_tokens: 3000 },
    response_format: { type: "text", mime_type: "application/json", schema },
  });
  try {
    return JSON.parse(answer);
  } catch {
    throw new VoiceError("service", `${EXTRACT_MODEL} returned invalid JSON`);
  }
}
