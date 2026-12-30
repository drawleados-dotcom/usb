import "server-only";
import { cacheLife } from "next/cache";

/** Speech and text understanding. Nothing here knows about a particular calculator, so others can reuse it. */
const BASE_URL = process.env.OPENAI_BASE_URL || "https://api.openai.com/v1";
const TRANSCRIBE_MODEL = process.env.VOICE_TRANSCRIBE_MODEL || "gpt-transcribe";
const EXTRACT_MODEL = process.env.VOICE_EXTRACT_MODEL || "gpt-6-luna";
/** Comma separated language codes, such as "en,ta". */
const LANGUAGES = (process.env.VOICE_LANGUAGES || "en").split(",").map((code) => code.trim()).filter(Boolean);

/** File endings the speech service accepts, by recording type. */
const extensions: Record<string, string> = {
  "audio/webm": "webm",
  "audio/mp4": "mp4",
  "audio/x-m4a": "m4a",
  "audio/mpeg": "mp3",
  "audio/ogg": "ogg",
  "audio/wav": "wav",
};

export const audioExtension = (type: string) => extensions[type.split(";")[0].trim().toLowerCase()];

/** "input": the visitor's recording or words were the problem. "service": ours or the provider's. */
export class VoiceError extends Error {
  constructor(
    readonly kind: "input" | "service",
    message: string,
  ) {
    super(message);
  }
}

/** Rechecked every minute, so a key added after the build is picked up without a rebuild. */
export async function hasVoiceKey() {
  "use cache";
  cacheLife("minutes");
  return Boolean(process.env.OPENAI_API_KEY);
}

async function send(path: string, init: RequestInit) {
  const key = process.env.OPENAI_API_KEY;
  if (!key) throw new VoiceError("service", "OPENAI_API_KEY is not set");
  let response: Response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      ...init,
      method: "POST",
      cache: "no-store",
      signal: AbortSignal.timeout(45_000),
      headers: { ...init.headers, Authorization: `Bearer ${key}` },
    });
  } catch (error) {
    throw new VoiceError("service", `${path}: ${error instanceof Error ? error.message : error}`);
  }
  if (!response.ok) {
    const detail = (await response.text()).slice(0, 300);
    throw new VoiceError(response.status === 400 ? "input" : "service", `${path} ${response.status}: ${detail}`);
  }
  return response.json();
}

export async function transcribe(audio: Blob, keywords: string[] = []): Promise<string> {
  const form = new FormData();
  form.set("file", audio, `recording.${audioExtension(audio.type)}`);
  form.set("model", TRANSCRIBE_MODEL);
  form.set("response_format", "json");
  for (const code of LANGUAGES) form.append("languages[]", code);
  for (const keyword of keywords) form.append("keywords[]", keyword.replace(/[<>\r\n]/g, " "));
  const data: { text?: unknown } = await send("/audio/transcriptions", { body: form });
  return typeof data.text === "string" ? data.text.trim() : "";
}

type Output = {
  status?: string;
  output?: { type: string; content?: { type: string; text?: string }[] }[];
};

/** Turns text into JSON that follows `schema`. The caller still checks every value. */
export async function extractJson(name: string, schema: object, instructions: string, text: string): Promise<unknown> {
  const data: Output = await send("/responses", {
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: EXTRACT_MODEL,
      store: false,
      reasoning: { effort: "low" },
      max_output_tokens: 3000,
      input: [
        { role: "system", content: instructions },
        { role: "user", content: text },
      ],
      text: { format: { type: "json_schema", name, schema, strict: true } },
    }),
  });
  const answer = (data.output ?? [])
    .flatMap((item) => (item.type === "message" ? (item.content ?? []) : []))
    .map((part) => (part.type === "output_text" ? part.text : ""))
    .join("");
  if (data.status !== "completed" || !answer) throw new VoiceError("service", `/responses returned no answer (${data.status})`);
  try {
    return JSON.parse(answer);
  } catch {
    throw new VoiceError("service", "/responses returned invalid JSON");
  }
}
