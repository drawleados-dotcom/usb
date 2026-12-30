import { floorLabel, formatRupees, type CalculatorConfig } from "@/lib/calculator/engine";

const unitText: Record<string, string> = { litre: "/litre", foot: "/running ft" };

/** What visitors can say, kept in view while they speak. Packages and extras come from the admin panel. */
export function VoiceGuide({ config }: { config: CalculatorConfig }) {
  const { packages, addons, settings } = config;
  const questions = [
    { ask: "What is your plot area?", example: "1,200 sq.ft, or 30 by 40" },
    { ask: "What is the built-up area on each floor?", example: "1,000 sq.ft" },
    { ask: "How many floors?", example: settings.maxFloors > 1 ? `Ground only, up to ${floorLabel(settings.maxFloors)}` : "Ground only" },
    { ask: "Do you need car parking? For how many cars?", example: "Parking for one car, or no parking" },
  ];

  return (
    <aside aria-labelledby="guide-title" className="rounded-2xl border border-cream-border bg-cream p-5 text-left md:p-6">
      <h3 id="guide-title" className="font-heading text-[18px] font-semibold text-navy">
        What to tell us
      </h3>
      <ol className="mt-4 grid gap-3">
        {questions.map(({ ask, example }, i) => (
          <li key={ask} className="flex gap-3">
            <span aria-hidden className="flex size-6 shrink-0 items-center justify-center rounded-full bg-brand text-[13px] font-semibold text-black">
              {i + 1}
            </span>
            <span>
              <span className="block text-[15px] leading-6 font-medium text-navy">{ask}</span>
              <span className="block text-[14px] leading-5 text-slate">{example}</span>
            </span>
          </li>
        ))}
      </ol>

      <h4 className="mt-6 text-[15px] font-semibold text-navy">Which package?</h4>
      <ul className="mt-2 grid grid-cols-2 gap-2">
        {packages.map((plan, i) => (
          <li key={i} className="rounded-xl border border-cream-border bg-white px-3 py-2.5">
            <span className="block text-[14px] font-medium text-navy">{plan.name}</span>
            <span className="block text-[16px] font-bold text-ink">
              {formatRupees(plan.rate)}
              <span className="text-[13px] font-normal text-slate">/sq.ft</span>
            </span>
          </li>
        ))}
      </ul>

      <h4 className="mt-6 text-[15px] font-semibold text-navy">Any extras?</h4>
      <ul className="mt-1 divide-y divide-cream-border">
        {addons.map((addon, i) => (
          <li key={i} className="flex justify-between gap-4 py-1.5 text-[14px] leading-5">
            <span className="text-navy">{addon.name}</span>
            <span className="shrink-0 text-slate tabular-nums">
              {formatRupees(addon.price)}
              {unitText[addon.unit]}
            </span>
          </li>
        ))}
      </ul>
    </aside>
  );
}
