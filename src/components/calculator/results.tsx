"use client";

import { Download } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  LOAN_RATE,
  LOAN_YEARS,
  floorLabel,
  formatNumber,
  formatRupees,
  monthlyPayment,
  type CalculatorConfig,
  type CalculatorInput,
  type Estimate,
} from "@/lib/calculator/engine";
import { Slider } from "./controls";

type ResultsProps = {
  config: CalculatorConfig;
  input: CalculatorInput;
  estimate: Estimate;
  disclaimer: string;
  createdAt?: number;
  onBack?: () => void;
  onEdit: () => void;
  editLabel: string;
};

const formatDate = new Intl.DateTimeFormat("en-IN", { dateStyle: "long", timeZone: "Asia/Kolkata" });
const heading = "font-heading text-[19px] font-semibold text-navy";

export function Results({ config, input, estimate, disclaimer, createdAt, onBack, onEdit, editLabel }: ResultsProps) {
  const [rate, setRate] = useState(config.settings.loanRate);
  const [years, setYears] = useState(config.settings.loanYears);
  const [pdf, setPdf] = useState<"idle" | "busy" | "failed">("idle");
  const monthly = monthlyPayment(estimate.total, rate, years);
  const largest = Math.max(...estimate.phases.map((phase) => phase.percent));

  const facts = [
    ["Total built-up area", `${formatNumber(estimate.totalArea)} sq.ft`],
    ["Floors", floorLabel(input.floors)],
    ["Package", config.packages[input.package].name],
    ["Duration", `${estimate.months} months`],
    ["Floor area ratio", (estimate.totalArea / input.plotArea).toFixed(2)],
    ["Overall rate", `${formatRupees(estimate.perSqft)}/sq.ft`],
  ];

  async function download() {
    setPdf("busy");
    try {
      const { downloadPdf } = await import("@/lib/calculator/pdf");
      await downloadPdf({ config, input, estimate, disclaimer, loan: { rate, years, monthly } });
      setPdf("idle");
    } catch (error) {
      console.error("PDF failed", error);
      setPdf("failed");
    }
  }

  return (
    <div className="grid gap-10">
      <div>
        {createdAt && <p className="mb-4 text-[15px] text-slate">Saved on {formatDate.format(createdAt)}, using the rates at that time.</p>}
        <div className="rounded-2xl bg-navy px-4 py-8 text-center text-white">
          <h2 className="text-[15px] font-medium text-white/80">Total estimated construction cost</h2>
          <p className="mt-2 font-heading text-[clamp(34px,6vw,54px)] leading-tight font-bold text-brand">{formatRupees(estimate.total)}</p>
          <p className="mt-2 text-[15px] text-white/80">
            Likely range: {formatRupees(estimate.low)} – {formatRupees(estimate.high)}
          </p>
        </div>
        <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-5 md:grid-cols-3">
          {facts.map(([label, value]) => (
            <div key={label} className="border-l-2 border-brand pl-3">
              <dt className="text-[13px] text-slate">{label}</dt>
              <dd className="mt-0.5 text-[17px] font-semibold text-navy">{value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <section aria-labelledby="phases-title">
        <h3 id="phases-title" className={heading}>
          Construction cost by phase
        </h3>
        {estimate.extras.length > 0 && <p className="mt-1 text-[14px] text-slate">Extras are listed separately below.</p>}
        <ul className="mt-5 grid gap-4">
          {estimate.phases.map((phase, i) => (
            <li key={i}>
              <p className="flex flex-wrap justify-between gap-x-4 text-[15px]">
                <span className="font-medium text-navy">{phase.name}</span>
                <span className="text-slate tabular-nums">
                  {phase.percent}% · {formatRupees(phase.amount)}
                </span>
              </p>
              <span aria-hidden className="mt-1.5 block h-2 overflow-hidden rounded-full bg-black/5">
                <span className="block h-full rounded-full bg-brand" style={{ width: `${(phase.percent / largest) * 100}%` }} />
              </span>
            </li>
          ))}
        </ul>
      </section>

      {estimate.extras.length > 0 && (
        <section aria-labelledby="extras-title">
          <h3 id="extras-title" className={heading}>
            Extras included
          </h3>
          <ul className="mt-3 divide-y divide-black/10 border-y border-black/10">
            {estimate.extras.map((extra, i) => (
              <li key={i} className="flex justify-between gap-4 py-3 text-[15px]">
                <span className="text-navy">{extra.name}</span>
                <span className="font-semibold tabular-nums">{formatRupees(extra.amount)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="emi-title" className="rounded-2xl border border-cream-border bg-cream p-5 md:p-7">
        <h3 id="emi-title" className={heading}>
          EMI estimate
        </h3>
        <p className="mt-2 text-[28px] leading-tight font-bold text-navy">
          {formatRupees(monthly)} <span className="text-[15px] font-normal text-slate">per month, if the full cost is financed</span>
        </p>
        <div className="mt-5 grid gap-6 md:grid-cols-2">
          <label className="text-[15px] text-slate">
            Interest rate: <strong className="text-navy">{rate}%</strong>
            <Slider {...LOAN_RATE} step={0.1} value={rate} onChange={(value) => setRate(Number(value))} className="mt-2" />
          </label>
          <label className="text-[15px] text-slate">
            Loan period: <strong className="text-navy">{years} years</strong>
            <Slider {...LOAN_YEARS} value={years} onChange={(value) => setYears(Number(value))} className="mt-2" />
          </label>
        </div>
      </section>

      <p className="text-[14px] leading-6 text-slate">{disclaimer}</p>

      <div>
        <div className="flex flex-wrap items-center gap-3">
          <Button type="button" size="md" className="gap-2 px-6 font-medium" disabled={pdf === "busy"} onClick={download}>
            <Download aria-hidden className="size-5" />
            {pdf === "busy" ? "Preparing PDF…" : "Download PDF"}
          </Button>
          {onBack && (
            <Button type="button" variant="light" className="border border-black/20" onClick={onBack}>
              Back
            </Button>
          )}
          <Button type="button" variant="light" className="border border-black/20" onClick={onEdit}>
            {editLabel}
          </Button>
        </div>
        {pdf === "failed" && (
          <p role="alert" className="mt-3 text-[14px] text-red-700">
            The PDF couldn&apos;t be created. Check your connection and try again.
          </p>
        )}
      </div>
    </div>
  );
}
