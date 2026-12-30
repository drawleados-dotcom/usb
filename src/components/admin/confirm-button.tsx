"use client";

import { useState, useTransition } from "react";
import { cn } from "@/lib/utils";
import { secondaryButton } from "./form";
import { Modal } from "./modal";

type ConfirmButtonProps = {
  title: string;
  text: string;
  label: string;
  /** Returns an error to show, if any. */
  action: () => Promise<{ error?: string } | void>;
  children: React.ReactNode;
  className?: string;
  ariaLabel?: string;
};

/** Asks first, for things that can't be undone. */
export function ConfirmButton({ title, text, label, action, children, className, ariaLabel }: ConfirmButtonProps) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  return (
    <>
      <button type="button" aria-label={ariaLabel} onClick={() => setOpen(true)} className={className ?? cn(secondaryButton, "text-red-700 hover:bg-red-50")}>
        {children}
      </button>
      <Modal
        open={open}
        title={title}
        onClose={() => {
          setOpen(false);
          setError("");
        }}
      >
        <p className="text-[15px] leading-6 text-slate">{text}</p>
        {error && (
          <p role="alert" className="mt-3 rounded-lg bg-red-50 px-4 py-3 text-[14px] text-red-800">
            {error}
          </p>
        )}
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button type="button" onClick={() => setOpen(false)} className={secondaryButton}>
            Cancel
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={() =>
              startTransition(async () => {
                const result = await action();
                if (result?.error) setError(result.error);
                else setOpen(false);
              })
            }
            className="inline-flex h-11 items-center rounded-full bg-red-700 px-6 text-[15px] font-semibold text-white transition hover:bg-red-800 disabled:opacity-50"
          >
            {pending ? "Working…" : label}
          </button>
        </div>
      </Modal>
    </>
  );
}
