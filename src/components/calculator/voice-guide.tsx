import { floorLabel, formatRupees, type CalculatorConfig } from "@/lib/calculator/engine";
import type { VoiceLanguage } from "@/lib/voice/languages";

const unitText: Record<string, string> = { litre: "/litre", foot: "/running ft" };

type Guide = {
  intro: string;
  title: string;
  /** `top` is the most floors offered, such as "G + 3". */
  questions: (top: string | null) => { ask: string; example: string }[];
  packages: string;
  extras: string;
};

export const guides: Record<VoiceLanguage, Guide> = {
  en: {
    intro:
      "Tap the microphone and answer the questions in one go. For example: “A G plus 1 house on a 1,200 square feet plot, 1,000 square feet on each floor, Premium package, parking for one car, and solar panels.”",
    title: "What to tell us",
    questions: (top) => [
      { ask: "What is your plot area?", example: "1,200 sq.ft, or 30 by 40" },
      { ask: "What is the built-up area on each floor?", example: "1,000 sq.ft" },
      { ask: "How many floors?", example: top ? `Ground only, up to ${top}` : "Ground only" },
      { ask: "Do you need car parking? For how many cars?", example: "Parking for one car, or no parking" },
    ],
    packages: "Which package?",
    extras: "Any extras?",
  },
  ta: {
    intro:
      "மைக்கைத் தொட்டு, எல்லா கேள்விகளுக்கும் ஒரே முறையில் பதில் சொல்லுங்கள். உதாரணம்: “1200 square feet plot-ல G plus 1 வீடு கட்டணும், ஒவ்வொரு floor-க்கும் 1000 square feet, Premium package, ஒரு car parking, solar panels வேணும்.”",
    title: "என்னென்ன சொல்ல வேண்டும்",
    questions: (top) => [
      { ask: "உங்கள் பிளாட் (மனை) அளவு என்ன?", example: "1200 சதுர அடி, அல்லது 30க்கு 40" },
      { ask: "ஒவ்வொரு தளத்திலும் பில்ட்-அப் ஏரியா எவ்வளவு?", example: "1000 சதுர அடி" },
      { ask: "எத்தனை தளங்கள்?", example: top ? `தரை தளம் மட்டும், அல்லது ${top} வரை` : "தரை தளம் மட்டும்" },
      { ask: "கார் பார்க்கிங் வேண்டுமா? எத்தனை கார்களுக்கு?", example: "ஒரு கார் பார்க்கிங், அல்லது பார்க்கிங் வேண்டாம்" },
    ],
    packages: "எந்த பேக்கேஜ்?",
    extras: "கூடுதலாக ஏதாவது வேண்டுமா?",
  },
};

/** What visitors can say, kept in view while they speak. Packages and extras come from the admin panel. */
export function VoiceGuide({ config, language }: { config: CalculatorConfig; language: VoiceLanguage }) {
  const { packages, addons, settings } = config;
  const guide = guides[language];
  const questions = guide.questions(settings.maxFloors > 1 ? floorLabel(settings.maxFloors) : null);

  return (
    <aside lang={language} aria-labelledby="guide-title" className="rounded-2xl border border-cream-border bg-cream p-5 text-left md:p-6">
      <h3 id="guide-title" className="font-heading text-[18px] font-semibold text-navy">
        {guide.title}
      </h3>
      <ol className="mt-4 grid gap-3">
        {questions.map(({ ask, example }, i) => (
          <li key={ask} className="flex gap-3">
            <span
              aria-hidden
              className="flex size-6 shrink-0 items-center justify-center rounded-full bg-brand text-[13px] font-semibold text-black"
            >
              {i + 1}
            </span>
            <span>
              <span className="block text-[15px] leading-6 font-medium text-navy">{ask}</span>
              <span className="block text-[14px] leading-5 text-slate">{example}</span>
            </span>
          </li>
        ))}
      </ol>

      <h4 className="mt-6 text-[15px] font-semibold text-navy">{guide.packages}</h4>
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

      <h4 className="mt-6 text-[15px] font-semibold text-navy">{guide.extras}</h4>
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
