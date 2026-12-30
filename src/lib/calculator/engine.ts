/** The only place the estimate is worked out. Plain functions, so the browser, server and tests can share them. */
export type AddonUnit = "fixed" | "litre" | "foot";

export type CalculatorConfig = {
  settings: {
    baseMonths: number;
    monthsPerFloor: number;
    maxFloors: number;
    parkingBay: number;
    rangePercent: number;
    loanRate: number;
    loanYears: number;
  };
  packages: { name: string; rate: number; parkingRate: number; badge: string }[];
  addons: { name: string; unit: string; price: number; quantity: number }[];
  phases: { name: string; percent: number }[];
};

/** `package` and `addons[].index` are positions in the config lists. */
export type CalculatorInput = {
  plotArea: number;
  builtUpArea: number;
  parkingCars: number;
  floors: number;
  package: number;
  addons: { index: number; quantity: number }[];
};

export type RawInput = {
  [Key in Exclude<keyof CalculatorInput, "addons">]: unknown;
} & { addons: { index: number; quantity: unknown }[] };

export type InputErrors = Partial<Record<string, string>>;

export const AREA = { min: 400, max: 10_000 };
export const MAX_CARS = 4;
export const LOAN_RATE = { min: 7, max: 12 };
export const LOAN_YEARS = { min: 5, max: 30 };
const MAX_QUANTITY = 100_000;

const toNumber = (value: unknown) =>
  typeof value === "number" ? value : typeof value === "string" && value.trim() ? Number(value) : NaN;

const within = (value: number, min: number, max: number) => Number.isInteger(value) && value >= min && value <= max;

export const formatNumber = (value: number) => Math.round(value).toLocaleString("en-IN");
export const formatRupees = (value: number) => `₹${formatNumber(value)}`;
export const floorLabel = (floors: number) => (floors === 1 ? "Ground Only" : `G + ${floors - 1}`);

/** Error keys are the input name, or "addon.<index>". */
export function validateInput(config: CalculatorConfig, raw: RawInput) {
  const errors: InputErrors = {};
  const check = (key: string, value: unknown, min: number, max: number, message: string) => {
    const number = toNumber(value);
    if (!within(number, min, max)) errors[key] = message;
    return number;
  };
  const areaMessage = `Enter a whole number from ${formatNumber(AREA.min)} to ${formatNumber(AREA.max)} sq.ft.`;

  const input: CalculatorInput = {
    plotArea: check("plotArea", raw.plotArea, AREA.min, AREA.max, areaMessage),
    builtUpArea: check("builtUpArea", raw.builtUpArea, AREA.min, AREA.max, areaMessage),
    parkingCars: check("parkingCars", raw.parkingCars, 0, MAX_CARS, `Choose up to ${MAX_CARS} cars.`),
    floors: check("floors", raw.floors, 1, config.settings.maxFloors, "Choose the number of floors."),
    package: check("package", raw.package, 0, config.packages.length - 1, "Choose a package."),
    addons: raw.addons
      .filter(({ index }) => config.addons[index])
      .map(({ index, quantity }) => ({
        index,
        quantity:
          config.addons[index].unit === "fixed"
            ? 1
            : check(`addon.${index}`, quantity, 1, MAX_QUANTITY, `Enter a whole number from 1 to ${formatNumber(MAX_QUANTITY)}.`),
      })),
  };
  return { input, errors, valid: Object.keys(errors).length === 0 };
}

export const parkingCost = (config: CalculatorConfig, input: Pick<CalculatorInput, "parkingCars" | "package">) =>
  input.parkingCars * config.settings.parkingBay * config.packages[input.package].parkingRate;

export const timelineMonths = ({ settings }: CalculatorConfig, floors: number) =>
  settings.baseMonths + (floors - 1) * settings.monthsPerFloor;

export function calculate(config: CalculatorConfig, input: CalculatorInput) {
  const totalArea = input.builtUpArea * input.floors;
  const baseCost = totalArea * config.packages[input.package].rate;

  const extras = input.addons.map(({ index, quantity }) => {
    const { name, unit, price } = config.addons[index];
    return { name, amount: unit === "fixed" ? price : price * quantity };
  });
  if (input.parkingCars) extras.push({ name: `Car Parking (${input.parkingCars})`, amount: parkingCost(config, input) });

  const total = baseCost + extras.reduce((sum, extra) => sum + extra.amount, 0);
  const margin = (total * config.settings.rangePercent) / 100;
  return {
    totalArea,
    baseCost,
    extras,
    total,
    low: total - margin,
    high: total + margin,
    perSqft: total / totalArea,
    months: timelineMonths(config, input.floors),
    phases: config.phases.map(({ name, percent }) => ({ name, percent, amount: (baseCost * percent) / 100 })),
  };
}

export type Estimate = ReturnType<typeof calculate>;

export function monthlyPayment(amount: number, yearlyRate: number, years: number) {
  const rate = yearlyRate / 12 / 100;
  const months = years * 12;
  if (!rate) return amount / months;
  const growth = (1 + rate) ** months;
  return (amount * rate * growth) / (growth - 1);
}
