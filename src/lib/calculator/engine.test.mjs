import assert from "node:assert/strict";
import { test } from "node:test";
import { calculate, monthlyPayment, validateInput } from "./engine.ts";

const config = {
  settings: { baseMonths: 11, monthsPerFloor: 4, maxFloors: 4, parkingBay: 200, rangePercent: 8, loanRate: 8.5, loanYears: 20 },
  packages: [{ name: "Standard", rate: 2000, parkingRate: 1900, badge: "" }],
  addons: [
    { name: "Solar", unit: "fixed", price: 150000, quantity: 1 },
    { name: "Sump", unit: "litre", price: 25, quantity: 10000 },
  ],
  phases: [
    { name: "Structure", percent: 60 },
    { name: "Finishing", percent: 40 },
  ],
};
const raw = { plotArea: "1200", builtUpArea: "1000", parkingCars: 1, floors: 2, package: 0, addons: [{ index: 0, quantity: "" }, { index: 1, quantity: "100" }] };

test("adds construction, extras and parking", () => {
  const { input, valid } = validateInput(config, raw);
  assert.ok(valid);
  const estimate = calculate(config, input);
  assert.equal(estimate.baseCost, 4_000_000);
  assert.equal(estimate.total, 4_000_000 + 150_000 + 2_500 + 380_000);
  assert.equal(estimate.months, 15);
  assert.deepEqual(estimate.phases.map((phase) => phase.amount), [2_400_000, 1_600_000]);
});

test("rejects missing, out of range and invalid values", () => {
  const { errors } = validateInput(config, { ...raw, plotArea: "", builtUpArea: "99999", floors: 9, package: 3, addons: [{ index: 1, quantity: "-5" }] });
  assert.deepEqual(Object.keys(errors).sort(), ["addon.1", "builtUpArea", "floors", "package", "plotArea"]);
});

test("works out the monthly payment", () => {
  assert.equal(Math.round(monthlyPayment(1_000_000, 8.5, 20)), 8678);
  assert.equal(monthlyPayment(120_000, 0, 10), 1000);
});
