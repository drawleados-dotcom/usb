"use client";

import { LoaderCircle, Mic, Square } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useRecorder } from "@/components/voice/use-recorder";
import { voiceLanguages, type VoiceLanguage } from "@/lib/voice/languages";
import type { CalculatorConfig } from "@/lib/calculator/engine";
import { ApiError, extractValues, transcribeAudio, type VoiceResult } from "./api";
import { Choice } from "./controls";
import { VoiceGuide, guides } from "./voice-guide";

type VoicePanelProps = {
  config: CalculatorConfig;
  language: VoiceLanguage;
  onLanguage: (language: VoiceLanguage) => void;
  onResult: (result: VoiceResult) => void;
  onManual: () => void;
};

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

export function VoicePanel({ config, language, onLanguage, onResult, onManual }: VoicePanelProps) {
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  /** Kept so a failed second step can be retried without speaking again. */
  const [heard, setHeard] = useState<{ id: string; transcript: string } | null>(null);
  const recorder = useRecorder({ onAudio: process, onError: setError });

  async function extract(voice: { id: string; transcript: string }) {
    setBusy("Finding your details…");
    onResult(await extractValues(voice.id));
  }

  async function run(work: () => Promise<void>) {
    setError(null);
    try {
      await work();
    } catch (failure) {
      setError(failure instanceof ApiError ? failure.message : "Something went wrong. Please try again.");
    }
    setBusy(null);
  }

  function process(audio: Blob) {
    return run(async () => {
      setBusy("Converting your speech to text…");
      const voice = await transcribeAudio(audio, language);
      setHeard(voice);
      await extract(voice);
    });
  }

  function record() {
    setError(null);
    setHeard(null);
    recorder.start();
  }

  const recording = recorder.state === "recording";

  return (
    <div className="grid gap-8 lg:grid-cols-2 lg:gap-10">
      <section aria-labelledby="voice-title" className="text-center lg:sticky lg:top-[95px] lg:self-start">
        <h2 id="voice-title" className="font-heading text-[22px] leading-tight font-semibold text-navy md:text-[26px]">
          Tell us about your home
        </h2>
        <fieldset disabled={Boolean(busy) || recorder.state !== "idle"} className="mt-5 disabled:opacity-50">
          <legend className="mx-auto text-[14px] text-slate">Which language will you speak?</legend>
          <div className="mt-2 flex flex-wrap justify-center gap-2">
            {voiceLanguages.map(({ value, label }) => (
              <Choice
                key={value}
                name="voice-language"
                checked={language === value}
                onSelect={() => onLanguage(value)}
                className="flex h-11 items-center rounded-full px-5 text-[15px] font-medium"
              >
                <span lang={value}>{label}</span>
              </Choice>
            ))}
          </div>
        </fieldset>
        <p lang={language} className="mx-auto mt-5 max-w-[560px] text-[15px] leading-6 text-slate">
          {guides[language].intro}
        </p>

        <div className="mt-8 flex min-h-[168px] flex-col items-center justify-center">
          {busy ? (
            <>
              <LoaderCircle aria-hidden className="size-12 animate-spin text-amber-dot" />
              <p role="status" className="mt-4 text-[16px] font-medium text-navy">
                {busy}
              </p>
            </>
          ) : (
            <>
              <button
                type="button"
                disabled={recorder.state === "starting"}
                onClick={recording ? recorder.stop : record}
                aria-label={recording ? "Stop recording" : "Start recording"}
                style={recording ? { boxShadow: `0 0 0 ${6 + Math.round(recorder.level * 28)}px rgb(220 38 38 / 0.18)` } : undefined}
                className={`flex size-24 items-center justify-center rounded-full transition disabled:opacity-60 ${recording ? "bg-play text-white" : "bg-brand text-black shadow-[0_0_0_10px_var(--color-cream)] hover:brightness-95"}`}
              >
                {recording ? <Square aria-hidden className="size-8 fill-current" /> : <Mic aria-hidden className="size-10" />}
              </button>
              <p role="status" className="mt-6 text-[16px] font-medium text-navy">
                {recording
                  ? "Recording. Tap to finish."
                  : recorder.state === "starting"
                    ? "Allow microphone access to begin."
                    : "Tap to speak"}
              </p>
              {recording && (
                <p className="mt-1 text-[15px] text-slate tabular-nums">
                  {clock(recorder.seconds)} of {clock(recorder.maxSeconds)}
                  <button type="button" onClick={recorder.cancel} className="ml-3 min-h-10 px-1 underline">
                    Cancel
                  </button>
                </p>
              )}
            </>
          )}
        </div>

        {heard && !recording && (
          <div className="mx-auto mt-6 max-w-[620px] rounded-2xl bg-cream p-4 text-left">
            <p className="text-[14px] font-semibold text-navy">What we heard</p>
            <p className="mt-1 text-[15px] leading-6">{heard.transcript}</p>
          </div>
        )}

        {error && (
          <div role="alert" className="mx-auto mt-6 max-w-[620px] rounded-2xl bg-red-50 p-4 text-[15px] leading-6 text-red-800">
            <p>{error}</p>
            <div className="mt-3 flex flex-wrap justify-center gap-3">
              {heard && (
                <Button type="button" onClick={() => run(() => extract(heard))}>
                  Try again
                </Button>
              )}
              <Button type="button" variant="light" className="border border-black/20" onClick={onManual}>
                Enter manually
              </Button>
            </div>
          </div>
        )}

        <p className="mx-auto mt-8 max-w-[560px] text-[13px] leading-5 text-slate">
          Google Gemini turns your recording into text, and Google may use it to improve its products. We save the text with your estimate,
          not the audio. Please don’t say personal details.
        </p>
      </section>
      <VoiceGuide config={config} language={language} />
    </div>
  );
}
