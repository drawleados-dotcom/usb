import type { InputErrors, RawInput } from "@/lib/calculator/engine";
import type { Extraction } from "@/lib/calculator/extract";
import type { Calculation, CalculationSummary } from "@/lib/calculator/store";
import type { VoiceLanguage } from "@/lib/voice/languages";

export type VoiceResult = { id: string; transcript: string; text: string; extraction: Extraction; understood: boolean };

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status = 0,
    readonly errors: InputErrors = {},
  ) {
    super(message);
  }
}

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`/api/calculator/${path}`, init);
  } catch {
    throw new ApiError("We couldn’t reach the server. Check your connection and try again.");
  }
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) throw new ApiError(data?.error ?? "Something went wrong. Please try again.", response.status, data?.errors);
  return data;
}

const post = (body: unknown): RequestInit => ({
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

export function transcribeAudio(audio: Blob, language: VoiceLanguage) {
  const form = new FormData();
  form.set("audio", audio, "recording");
  form.set("language", language);
  return call<{ id: string; transcript: string }>("transcribe", { method: "POST", body: form });
}

export const extractValues = (id: string, text?: string) => call<VoiceResult>("extract", post({ id, text }));

export const saveCalculation = (input: RawInput, expectedTotal: number, voiceId?: string) =>
  call<{ id: string; createdAt: number }>("calculations", post({ input, expectedTotal, voiceId }));

export const listCalculations = () => call<{ calculations: CalculationSummary[] }>("calculations").then((data) => data.calculations);

export const readCalculation = (id: string) => call<Calculation>(`calculations/${encodeURIComponent(id)}`);
