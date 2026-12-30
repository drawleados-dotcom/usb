"use client";

import { ChevronRight, Mic } from "lucide-react";
import { useEffect, useState } from "react";
import { floorLabel, formatNumber, formatRupees } from "@/lib/calculator/engine";
import type { Calculation, CalculationSummary } from "@/lib/calculator/store";
import { ApiError, listCalculations, readCalculation } from "./api";

const formatDate = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });

/** Estimates made earlier in this browser. `version` changes after each save. */
export function History({ version, onOpen }: { version: number; onOpen: (calculation: Calculation) => void }) {
  const [items, setItems] = useState<CalculationSummary[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let current = true;
    listCalculations().then(
      (list) => current && setItems(list),
      () => {}, // The calculator works without the list.
    );
    return () => {
      current = false;
    };
  }, [version]);

  async function open(id: string) {
    setError(null);
    try {
      onOpen(await readCalculation(id));
    } catch (failure) {
      setError(failure instanceof ApiError ? failure.message : "This estimate couldn’t be opened.");
    }
  }

  if (!items.length) return null;
  return (
    <section aria-labelledby="history-title" className="mx-auto mt-12 max-w-[904px]">
      <h2 id="history-title" className="font-heading text-[22px] font-semibold text-navy">
        Your previous estimates
      </h2>
      <p className="mt-1 text-[14px] text-slate">Only visible in this browser.</p>
      {error && (
        <p role="alert" className="mt-3 text-[14px] text-red-700">
          {error}
        </p>
      )}
      <ul className="mt-4 divide-y divide-black/10 overflow-hidden rounded-2xl border border-black/10 bg-white">
        {items.map((item) => (
          <li key={item.id}>
            <button type="button" onClick={() => open(item.id)} className="flex w-full items-center gap-3 px-5 py-4 text-left transition hover:bg-cream">
              <span className="min-w-0 grow">
                <span className="block text-[17px] font-semibold text-navy">{formatRupees(item.total)}</span>
                <span className="block text-[14px] text-slate">
                  {formatNumber(item.totalArea)} sq.ft, {floorLabel(item.floors)}, {item.package}
                </span>
                <span className="flex items-center gap-1.5 text-[13px] text-slate">
                  {formatDate.format(item.createdAt)}
                  {item.method === "voice" && (
                    <>
                      <Mic aria-hidden className="size-3.5" /> Voice
                    </>
                  )}
                </span>
              </span>
              <ChevronRight aria-hidden className="size-5 shrink-0 text-slate" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
