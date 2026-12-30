"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import type { FormFieldConfig } from "@/lib/leads/form";
import { cn } from "@/lib/utils";
import { readVisit } from "./visit-tracker";

type LeadFormProps = {
  form: "contact" | "popup" | "calculator";
  fields: FormFieldConfig[];
  button: string;
  note: string;
  onSent?: () => void;
};

const inputClass =
  "w-full rounded-lg border border-black/20 bg-white px-3.5 py-2.5 text-[16px] text-ink aria-invalid:border-play focus:border-amber-dot focus:outline-2 focus:outline-offset-0 focus:outline-amber/40";

const inputProps: Record<string, React.ComponentProps<"input">> = {
  name: { type: "text", autoComplete: "name", maxLength: 100 },
  phone: { type: "tel", autoComplete: "tel", maxLength: 30 },
  email: { type: "email", autoComplete: "email", maxLength: 150 },
  text: { type: "text", maxLength: 300 },
};

export function LeadForm({ form, fields, button, note, onSent }: LeadFormProps) {
  const [state, setState] = useState<{ busy?: boolean; error?: string; errors?: Record<string, string>; sent?: string }>({});
  const element = useRef<HTMLFormElement>(null);
  const sent = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (state.sent) sent.current?.focus();
    else if (state.errors) element.current?.querySelector<HTMLElement>("[aria-invalid]")?.focus();
  }, [state]);

  async function send(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setState({ busy: true });
    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          form,
          values: Object.fromEntries(fields.map((field, i) => [field.label, data.get(`field-${i}`)])),
          website: data.get("website"),
          page: location.pathname,
          visit: readVisit(),
        }),
      });
      const result = await response.json();
      if (!response.ok) return setState({ error: result.error, errors: result.errors });
      setState({ sent: result.message });
      onSent?.();
    } catch {
      setState({ error: "Your details weren’t sent. Check your connection and try again." });
    }
  }

  if (state.sent)
    return (
      <p ref={sent} tabIndex={-1} role="status" className="rounded-xl bg-emerald-50 px-5 py-6 text-[17px] leading-7 text-emerald-900 outline-none">
        {state.sent}
      </p>
    );

  return (
    <form ref={element} noValidate onSubmit={send} className="grid gap-4 text-left">
      {fields.map((field, i) => {
        const id = `${form}-${i}`;
        const error = state.errors?.[field.label];
        const shared = {
          id,
          name: `field-${i}`,
          required: field.required === "yes",
          "aria-invalid": error ? true : undefined,
          "aria-describedby": error ? `${id}-error` : undefined,
          className: inputClass,
        } as const;
        return (
          <div key={field.label}>
            <label htmlFor={id} className="mb-1.5 block text-[15px] font-medium text-ink">
              {field.label}
              {field.required !== "yes" && <span className="font-normal text-slate"> (optional)</span>}
            </label>
            {field.type === "message" ? (
              <textarea {...shared} rows={4} maxLength={3000} />
            ) : field.type === "select" ? (
              <select {...shared} defaultValue="">
                <option value="">Choose one</option>
                {field.options.split("\n").map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
            ) : (
              <input {...inputProps[field.type]} {...shared} />
            )}
            {error && (
              <p id={`${id}-error`} className="mt-1 text-[14px] text-red-700">
                {error}
              </p>
            )}
          </div>
        );
      })}
      {/* Hidden from people. Bots fill it in and are ignored. */}
      <div aria-hidden className="absolute -left-[9999px]">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {state.error && (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-[15px] text-red-800">
          {state.error}
        </p>
      )}
      <Button size="lg" disabled={state.busy} className={cn("mt-1 font-medium", state.busy && "opacity-60")}>
        {state.busy ? "Sending…" : button}
      </Button>
      {note && <p className="text-[13px] leading-5 text-slate">{note}</p>}
    </form>
  );
}
