"use client";

import { Keyboard, Mic } from "lucide-react";
import { useRef, useState } from "react";
import { markSeen } from "@/components/site/enquiry-popup";
import { Button } from "@/components/ui/button";
import {
  AREA,
  MAX_CARS,
  calculate,
  floorLabel,
  formatNumber,
  formatRupees,
  parkingCost,
  timelineMonths,
  validateInput,
  type CalculatorConfig,
  type CalculatorInput,
  type Estimate,
} from "@/lib/calculator/engine";
import type { Content } from "@/lib/content/defaults";
import type { Calculation } from "@/lib/calculator/store";
import { cn } from "@/lib/utils";
import type { VoiceLanguage } from "@/lib/voice/languages";
import { ApiError, saveCalculation, type VoiceResult } from "./api";
import { AreaField, Choice, Switch, numberInput } from "./controls";
import { DetailsPopup } from "./details-popup";
import { History } from "./history";
import { Results } from "./results";
import { Review, type ReviewRow } from "./review";
import { VoicePanel } from "./voice-panel";

const modes = [
  { value: "manual", label: "Manual Input", icon: Keyboard },
  { value: "voice", label: "Voice Input", icon: Mic },
] as const;
const steps = ["Area", "Floors", "Package", "Extras"];
const RESULTS = steps.length;
const units: Record<string, { rate: string; quantity: string }> = {
  litre: { rate: "/litre", quantity: "litres" },
  foot: { rate: "/running ft", quantity: "ft" },
};

const carLabel = (cars: number) => (cars === 0 ? "None" : cars === 1 ? "1 Car" : `${cars} Cars`);
const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

type Mode = "manual" | "voice";
type View = "steps" | "record" | "review" | "results";
type Shown = { config: CalculatorConfig; input: CalculatorInput; estimate: Estimate; createdAt?: number };

type CalculatorProps = {
  config: CalculatorConfig;
  disclaimer: string;
  voiceEnabled: boolean;
  formText: Content["calculatorForm"];
  formFields: Content["calculatorFields"];
};

export function Calculator({ config, disclaimer, voiceEnabled, formText, formFields }: CalculatorProps) {
  const { settings, packages, addons } = config;
  const startForm = { plotArea: "1200", builtUpArea: "1200", parkingCars: 0, floors: 1, package: Math.min(1, packages.length - 1) };
  const startExtras = () => addons.map((addon) => ({ on: false, quantity: String(addon.quantity) }));

  const [mode, setMode] = useState<Mode>("manual");
  const [view, setView] = useState<View>("steps");
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(startForm);
  const [extras, setExtras] = useState(startExtras);
  const [language, setLanguage] = useState<VoiceLanguage>("en");
  const [voice, setVoice] = useState<VoiceResult | null>(null);
  const [touched, setTouched] = useState<string[]>([]);
  const [shown, setShown] = useState<Shown | null>(null);
  const [busy, setBusy] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  /** Asked once per page visit, then changes can be recalculated freely. */
  const [introduced, setIntroduced] = useState(false);
  const [asking, setAsking] = useState(false);
  const [saves, setSaves] = useState(0);
  const card = useRef<HTMLDivElement>(null);

  const raw = { ...form, addons: extras.flatMap(({ on, quantity }, index) => (on ? [{ index, quantity }] : [])) };
  const { input, errors, valid } = validateInput(config, raw);
  const areaValid = !errors.plotArea && !errors.builtUpArea;
  const touch = (keys: string[]) => setTouched((before) => [...new Set([...before, ...keys])]);
  const change = (values: Partial<typeof form>) => {
    setForm({ ...form, ...values });
    touch(Object.keys(values));
  };
  const changeExtra = (index: number, values: Partial<(typeof extras)[number]>) => {
    setExtras(extras.map((extra, i) => (i === index ? { ...extra, ...values } : extra)));
    touch(["addons"]);
  };

  function show(nextView: View, nextStep = 0) {
    setView(nextView);
    setStep(nextStep);
    // Moves keyboard and screen reader users to the new step too.
    card.current?.focus({ preventScroll: true });
    card.current?.scrollIntoView({ block: "start" });
  }
  const go = (next: number) => show("steps", next);

  function changeMode(next: Mode) {
    if (next === mode) return;
    setMode(next);
    setSaveError(null);
    setVoice(null);
    show(next === "voice" ? "record" : "steps");
  }

  /** Puts what was heard into the same form that manual input uses. */
  function applyVoice(result: VoiceResult) {
    const { addons: heardAddons, ...values } = result.extraction.values;
    setForm({
      ...startForm,
      ...values,
      // An area that wasn't mentioned stays empty, so it has to be filled in.
      plotArea: String(values.plotArea ?? ""),
      builtUpArea: String(values.builtUpArea ?? ""),
    });
    setExtras(
      startExtras().map((extra, index) => {
        const heard = heardAddons.find((addon) => addon.index === index);
        return heard ? { on: true, quantity: String(heard.quantity) } : extra;
      }),
    );
    setTouched([]);
    setVoice(result);
    show("review");
  }

  function submit() {
    if (busy) return;
    if (!valid) return go(errors.plotArea || errors.builtUpArea ? 0 : errors.floors ? 1 : errors.package ? 2 : 3);
    if (!introduced) return setAsking(true);
    finish();
  }

  async function finish(justSent = false) {
    const estimate = calculate(config, input);
    setBusy(true);
    setSaveError(null);
    try {
      await saveCalculation(raw, estimate.total, voice?.id);
      setSaves((count) => count + 1);
    } catch (error) {
      const failure = error instanceof ApiError ? error : new ApiError("Your estimate couldn’t be saved.");
      // The server doesn't have their details, for example because cookies were cleared.
      if (failure.status === 428 && !justSent) {
        setBusy(false);
        return setAsking(true);
      }
      setSaveError(failure.message);
      // Out-of-date rates or refused inputs mean this estimate would be wrong.
      if (failure.status === 409 || failure.status === 422) return setBusy(false);
    }
    setBusy(false);
    setShown({ config, input, estimate });
    show("results");
  }

  function openSaved(calculation: Calculation) {
    setSaveError(null);
    setShown({ config: calculation.rates, input: calculation.input, estimate: calculation.result, createdAt: calculation.createdAt });
    show("results");
  }

  const areaText = (value: string) => (value ? `${Number(value) ? formatNumber(Number(value)) : value} sq.ft` : "Needs your answer");
  const chosen = input.addons.map(({ index, quantity }) => {
    const { name, unit } = addons[index];
    return units[unit] ? `${name} (${Number.isFinite(quantity) ? formatNumber(quantity) : "?"} ${units[unit].quantity})` : name;
  });
  const heard = voice?.extraction.values;
  const spoken = voice?.extraction.spoken;
  const known = (field: Exclude<keyof CalculatorInput, "addons">) => touched.includes(field) || heard?.[field] !== undefined;
  const said = (field: "plotArea" | "builtUpArea") => (touched.includes(field) ? undefined : spoken?.[field]);
  const addonError = Object.entries(errors).find(([key]) => key.startsWith("addon."))?.[1];
  const rows: ReviewRow[] = [
    {
      label: "Plot area",
      value: areaText(form.plotArea),
      step: 0,
      heard: known("plotArea"),
      spoken: said("plotArea"),
      error: errors.plotArea,
    },
    {
      label: "Built-up area per floor",
      value: areaText(form.builtUpArea),
      step: 0,
      heard: known("builtUpArea"),
      spoken: said("builtUpArea"),
      error: errors.builtUpArea,
    },
    { label: "Floors", value: floorLabel(form.floors), step: 1, heard: known("floors") },
    {
      label: "Package",
      value: `${packages[form.package].name}, ${formatRupees(packages[form.package].rate)}/sq.ft`,
      step: 2,
      heard: known("package"),
    },
    { label: "Car parking", value: form.parkingCars ? carLabel(form.parkingCars) : "None", step: 0, heard: known("parkingCars") },
    {
      label: "Extras",
      value: chosen.join(", ") || "None",
      step: 3,
      heard: chosen.length > 0 || touched.includes("addons"),
      error: addonError,
    },
  ];

  const title = (text: string, note: string) => (
    <div className="mb-7">
      <h2 className="font-heading text-[22px] leading-tight font-semibold text-navy md:text-[26px]">{text}</h2>
      <p className="mt-2 text-[15px] leading-6 text-slate">{note}</p>
    </div>
  );

  return (
    <>
      <div
        ref={card}
        tabIndex={-1}
        role="region"
        aria-label="Construction cost calculator"
        className="mx-auto mt-8 max-w-[904px] scroll-mt-[83px] rounded-[24px] border border-cream-border bg-white p-5 shadow-[0_24px_60px_-24px_rgba(146,94,4,0.35)] outline-none md:mt-12 md:p-10"
      >
        {voiceEnabled && (
          <fieldset disabled={busy} className="mx-auto mb-8 grid max-w-[440px] grid-cols-2 gap-1 rounded-full bg-black/5 p-1 md:mb-10">
            <legend className="sr-only">How would you like to enter your details?</legend>
            {modes.map(({ value, label, icon: Icon }) => (
              <label
                key={value}
                className={cn(
                  "relative flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full text-[15px] font-medium transition has-focus-visible:outline-2 has-focus-visible:outline-navy",
                  mode === value ? "bg-white text-navy shadow" : "text-slate hover:text-navy",
                )}
              >
                <input type="radio" name="input-method" checked={mode === value} onChange={() => changeMode(value)} className="sr-only" />
                <Icon aria-hidden className="size-4" />
                {label}
              </label>
            ))}
          </fieldset>
        )}

        {view === "record" && <VoicePanel config={config} language={language} onLanguage={setLanguage} onResult={applyVoice} onManual={() => changeMode("manual")} />}

        {view === "review" && voice && (
          <Review
            key={voice.text}
            voice={voice}
            rows={rows}
            busy={busy}
            onReread={applyVoice}
            onEdit={go}
            onRecord={() => show("record")}
            onCalculate={submit}
          />
        )}

        {view === "steps" && (
          <>
            <ol className="mb-8 grid grid-cols-4 gap-2 md:mb-10 md:gap-3">
              {steps.map((label, i) => (
                <li key={label} aria-current={i === step ? "step" : undefined}>
                  <span className={cn("block h-1.5 rounded-full transition-colors", i <= step ? "bg-brand" : "bg-black/10")} />
                  <span
                    className={cn("mt-2 block text-[13px] md:text-[14px]", i === step ? "font-semibold text-navy" : "text-slate-light")}
                  >
                    <span className="max-md:hidden">{i + 1}. </span>
                    {label}
                  </span>
                </li>
              ))}
            </ol>

            <form
              noValidate
              onSubmit={(event) => {
                event.preventDefault();
                const stepValid = step === 0 ? areaValid : step === RESULTS - 1 ? valid : true;
                if (!stepValid) event.currentTarget.querySelector<HTMLElement>("[aria-invalid]")?.focus();
                else if (voice) show("review");
                else if (step === RESULTS - 1) submit();
                else go(step + 1);
              }}
            >
              {step === 0 && (
                <>
                  {title("Plot and built-up area", "Enter your plot size and the construction area on each floor.")}
                  <div className="grid gap-8">
                    <AreaField
                      id="plot-area"
                      label="Plot area"
                      value={form.plotArea}
                      {...AREA}
                      error={errors.plotArea}
                      onChange={(plotArea) => change({ plotArea })}
                    />
                    <div>
                      <AreaField
                        id="built-up-area"
                        label="Built-up area per floor"
                        value={form.builtUpArea}
                        {...AREA}
                        error={errors.builtUpArea}
                        onChange={(builtUpArea) => change({ builtUpArea })}
                      />
                      {areaValid && (
                        <p className="mt-2 text-[14px] text-slate">
                          {input.builtUpArea > input.plotArea
                            ? "The built-up area is larger than your plot. Check both numbers."
                            : `Covers ${Math.round((input.builtUpArea / input.plotArea) * 100)}% of your plot.`}
                        </p>
                      )}
                    </div>
                    <fieldset>
                      <legend className="text-[16px] font-semibold text-navy">
                        Car parking <span className="font-normal text-slate">(optional)</span>
                      </legend>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {range(0, MAX_CARS).map((cars) => (
                          <Choice
                            key={cars}
                            name="parking"
                            checked={form.parkingCars === cars}
                            onSelect={() => change({ parkingCars: cars })}
                            className="flex h-11 items-center rounded-full px-5 text-[15px] font-medium"
                          >
                            {carLabel(cars)}
                          </Choice>
                        ))}
                      </div>
                      <p className="mt-3 text-[14px] text-slate">
                        {settings.parkingBay} sq.ft for each car.
                        {form.parkingCars > 0 &&
                          ` About ${formatRupees(parkingCost(config, input))} with the ${packages[form.package].name} package.`}
                      </p>
                    </fieldset>
                  </div>
                </>
              )}

              {step === 1 && (
                <fieldset>
                  <legend className="sr-only">Number of floors</legend>
                  {title("How many floors?", `Each extra floor adds about ${settings.monthsPerFloor} months.`)}
                  <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                    {range(1, settings.maxFloors).map((floors) => (
                      <Choice
                        key={floors}
                        name="floors"
                        checked={form.floors === floors}
                        onSelect={() => change({ floors })}
                        className="rounded-2xl px-3 py-6"
                      >
                        <span className="block font-heading text-[18px] font-semibold text-navy">{floorLabel(floors)}</span>
                        <span className="mt-1 block text-[14px] text-slate">{floors === 1 ? "1 floor" : `${floors} floors`}</span>
                      </Choice>
                    ))}
                  </div>
                  <p className="mt-5 text-[15px] text-slate">
                    Estimated timeline: <strong className="text-navy">{timelineMonths(config, form.floors)} months</strong>
                  </p>
                </fieldset>
              )}

              {step === 2 && (
                <fieldset>
                  <legend className="sr-only">Package</legend>
                  {title("Select your package", "Rates include materials, labour and site supervision.")}
                  <div className="grid grid-cols-2 gap-x-3 gap-y-5 md:grid-cols-4">
                    {packages.map((plan, i) => (
                      <Choice
                        key={i}
                        name="package"
                        checked={form.package === i}
                        onSelect={() => change({ package: i })}
                        className="rounded-2xl px-2 py-7"
                      >
                        {plan.badge && (
                          <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-brand px-3 py-1 text-[12px] leading-4 font-semibold whitespace-nowrap text-black">
                            {plan.badge}
                          </span>
                        )}
                        <span className="block font-heading text-[17px] font-semibold text-navy">{plan.name}</span>
                        <span className="mt-2 block text-[22px] leading-none font-bold text-ink">{formatRupees(plan.rate)}</span>
                        <span className="mt-1.5 block text-[13px] text-slate">per sq.ft</span>
                      </Choice>
                    ))}
                  </div>
                </fieldset>
              )}

              {step === 3 && (
                <>
                  {title("Any extra requirements?", "Extras are added on top of the construction cost.")}
                  <ul className="divide-y divide-black/10 border-y border-black/10">
                    {addons.map((addon, i) => {
                      const unit = units[addon.unit];
                      const error = errors[`addon.${i}`];
                      return (
                        <li key={i} className="py-3">
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                            <div className="min-w-0 grow basis-40">
                              <p className="text-[15px] font-semibold text-navy">{addon.name}</p>
                              <p className="mt-0.5 text-[14px] text-slate">
                                {formatRupees(addon.price)}
                                {unit?.rate}
                              </p>
                            </div>
                            {unit && extras[i].on && (
                              <span className="flex items-center gap-2 text-[14px] text-slate">
                                <input
                                  type="number"
                                  inputMode="numeric"
                                  min={1}
                                  aria-label={`${addon.name}, ${unit.quantity}`}
                                  aria-invalid={error ? true : undefined}
                                  aria-describedby={error ? `addon-${i}-error` : undefined}
                                  value={extras[i].quantity}
                                  onChange={(event) => changeExtra(i, { quantity: event.target.value })}
                                  className={cn(numberInput, "w-24")}
                                />
                                {unit.quantity}
                              </span>
                            )}
                            <Switch label={addon.name} checked={extras[i].on} onChange={(on) => changeExtra(i, { on })} />
                          </div>
                          {error && (
                            <p id={`addon-${i}-error`} role="alert" className="mt-1 text-[14px] text-red-700">
                              {error}
                            </p>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </>
              )}

              <div className="mt-9 flex flex-wrap-reverse items-center justify-between gap-3">
                {step > 0 && !voice ? (
                  <Button type="button" variant="light" className="border border-black/20" disabled={busy} onClick={() => go(step - 1)}>
                    Back
                  </Button>
                ) : (
                  <span />
                )}
                <Button size="md" className="px-7 font-medium disabled:opacity-60" disabled={busy}>
                  {voice ? "Save and Review" : busy ? "Calculating…" : step === RESULTS - 1 ? "Calculate Cost" : `Next: ${steps[step + 1]}`}
                </Button>
              </div>
            </form>
          </>
        )}

        {saveError && (
          <div
            role="alert"
            className="my-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-red-50 p-4 text-[15px] text-red-800"
          >
            <p>
              {saveError}
              {view === "results" && " Your estimate is below, but it isn’t in your saved list."}
            </p>
            {view === "results" && (
              <Button
                type="button"
                variant="light"
                className="border border-black/20 text-[16px] text-ink md:text-[16px]"
                disabled={busy}
                onClick={submit}
              >
                {busy ? "Saving…" : "Save again"}
              </Button>
            )}
          </div>
        )}

        {view === "results" && shown && (
          <Results
            {...shown}
            disclaimer={disclaimer}
            onBack={shown.createdAt ? undefined : () => (voice ? show("review") : go(RESULTS - 1))}
            onEdit={() => {
              if (voice) setVoice(null);
              if (mode === "voice") show("record");
              else go(0);
            }}
            editLabel={mode === "voice" ? "Record a new estimate" : shown.createdAt ? "New estimate" : "Edit from start"}
          />
        )}
        <p className="sr-only" aria-live="polite">
          {view === "results" && shown
            ? `Estimate ready: ${formatRupees(shown.estimate.total)} for ${formatNumber(shown.estimate.totalArea)} square feet.`
            : ""}
        </p>
      </div>
      <DetailsPopup
        text={formText}
        fields={formFields}
        open={asking}
        onOpenChange={setAsking}
        onSent={() => {
          setAsking(false);
          setIntroduced(true);
          // They have just left their details, so the enquiry popup shouldn't open by itself.
          markSeen();
          finish(true);
        }}
      />
      <History version={saves} onOpen={openSaved} />
    </>
  );
}
