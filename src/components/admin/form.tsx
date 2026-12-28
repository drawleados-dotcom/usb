import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export const inputClass =
  "w-full rounded-lg border border-black/15 bg-white px-3 py-2.5 text-[15px] text-ink transition focus:border-amber-dot focus:outline-2 focus:outline-offset-0 focus:outline-amber/40 aria-invalid:border-play";

export const primaryButton =
  "inline-flex h-11 items-center justify-center gap-2 rounded-full bg-brand px-6 text-[15px] font-semibold text-black transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50";

export const secondaryButton =
  "inline-flex h-11 items-center justify-center gap-2 rounded-full border border-black/15 bg-white px-5 text-[15px] font-medium text-ink transition hover:bg-black/5 disabled:cursor-not-allowed disabled:opacity-50";

export function Input({ label, id, className, ...props }: ComponentProps<"input"> & { label: string; id: string }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-[14px] font-medium text-ink">
        {label}
      </label>
      <input id={id} className={inputClass} {...props} />
    </div>
  );
}

export function Notice({ tone, children }: { tone: "error" | "success"; children: React.ReactNode }) {
  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "rounded-lg px-4 py-3 text-[14px]",
        tone === "error" ? "bg-red-50 text-red-800" : "bg-emerald-50 text-emerald-800",
      )}
    >
      {children}
    </p>
  );
}
