"use client";

import { CircleAlert } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ApiError, extractValues, type VoiceResult } from "./api";

export type ReviewRow = { label: string; value: string; step: number; heard: boolean; spoken?: string; error?: string };

type ReviewProps = {
  voice: VoiceResult;
  rows: ReviewRow[];
  busy: boolean;
  onReread: (voice: VoiceResult) => void;
  onEdit: (step: number) => void;
  onRecord: () => void;
  onCalculate: () => void;
};

/** Shows what was understood, so nothing is calculated before the visitor agrees. */
export function Review({ voice, rows, busy, onReread, onEdit, onRecord, onCalculate }: ReviewProps) {
  const [text, setText] = useState(voice.text);
  const [reading, setReading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { notes, unused } = voice.extraction;

  async function reread() {
    setReading(true);
    setError(null);
    try {
      onReread(await extractValues(voice.id, text));
    } catch (failure) {
      setError(failure instanceof ApiError ? failure.message : "Something went wrong. Please try again.");
    }
    setReading(false);
  }

  return (
    <section aria-labelledby="review-title">
      <h2 id="review-title" className="font-heading text-[22px] leading-tight font-semibold text-navy md:text-[26px]">
        Check your details
      </h2>
      <p className="mt-2 text-[15px] leading-6 text-slate">
        {voice.understood
          ? "This is what we understood. Change anything that isn’t right."
          : "We couldn’t find any house details in what you said. Correct the text, record again, or fill in the details below."}
      </p>

      <label htmlFor="transcript" className="mt-7 block text-[16px] font-semibold text-navy">
        What we heard
      </label>
      <textarea
        id="transcript"
        value={text}
        maxLength={2000}
        rows={3}
        onChange={(event) => setText(event.target.value)}
        className="mt-2 field-sizing-content min-h-24 w-full rounded-xl border border-black/20 bg-white p-3 text-[16px] leading-6"
      />
      <div className="mt-2 flex flex-wrap gap-3">
        <Button
          type="button"
          variant="light"
          className="border border-black/20 text-[16px] md:text-[16px]"
          disabled={reading || busy}
          onClick={onRecord}
        >
          Record again
        </Button>
        {text.trim() !== voice.text && (
          <Button
            type="button"
            className="text-[16px] disabled:opacity-50 md:text-[16px]"
            disabled={reading || busy || !text.trim()}
            onClick={reread}
          >
            {reading ? "Updating…" : "Update details from text"}
          </Button>
        )}
      </div>
      {error && (
        <p role="alert" className="mt-3 text-[14px] text-red-700">
          {error}
        </p>
      )}

      <ul className="mt-8 divide-y divide-black/10 border-y border-black/10">
        {rows.map((row) => (
          <li key={row.label} className="flex items-center gap-4 py-3">
            <div className="min-w-0 grow">
              <p className="text-[14px] text-slate">{row.label}</p>
              <p className={cn("mt-0.5 text-[17px] font-semibold", row.error ? "text-red-700" : "text-navy")}>{row.value}</p>
              {row.error ? (
                <p className="text-[14px] text-red-700">{row.error}</p>
              ) : row.heard ? (
                row.spoken && <p className="text-[14px] text-slate">You said {row.spoken}</p>
              ) : (
                <p className="text-[14px] text-slate">Not mentioned, so please check</p>
              )}
            </div>
            <button
              type="button"
              disabled={reading || busy}
              aria-label={`Change ${row.label.toLowerCase()}`}
              onClick={() => onEdit(row.step)}
              className="min-h-11 shrink-0 rounded-full border border-black/20 px-5 text-[15px] font-medium transition hover:bg-black/5"
            >
              Change
            </button>
          </li>
        ))}
      </ul>

      {(notes.length > 0 || unused.length > 0) && (
        <div className="mt-6 grid gap-3 rounded-2xl border border-cream-border bg-cream p-4 text-[15px] leading-6">
          {notes.map((note) => (
            <p key={note} className="flex gap-2">
              <CircleAlert aria-hidden className="mt-0.5 size-5 shrink-0 text-amber-dot" />
              {note}
            </p>
          ))}
          {unused.length > 0 && (
            <div>
              <p>We also heard these details, but this calculator doesn’t use them:</p>
              <ul className="mt-1 list-disc pl-6">
                {unused.map((detail) => (
                  <li key={detail}>{detail}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      <div className="mt-8 flex justify-end">
        <Button type="button" size="md" className="px-7 font-medium disabled:opacity-60" disabled={reading || busy} onClick={onCalculate}>
          {busy ? "Calculating…" : "Confirm and Calculate"}
        </Button>
      </div>
    </section>
  );
}
