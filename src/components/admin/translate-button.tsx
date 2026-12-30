"use client";

import { useState, useTransition } from "react";
import { translateCalculation } from "@/lib/calculator/actions";
import { secondaryButton } from "./form";

export function TranslateButton({ id }: { id: string }) {
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  return (
    <>
      <button
        type="button"
        disabled={pending}
        className={secondaryButton}
        onClick={() =>
          startTransition(async () => {
            try {
              setError((await translateCalculation(id)).error ?? "");
            } catch {
              setError("The translation didn’t finish. Check your connection and try again.");
            }
          })
        }
      >
        {pending ? "Translating…" : "Translate to English"}
      </button>
      {error && <p role="alert" className="mt-2 text-[14px] text-red-700">{error}</p>}
    </>
  );
}
