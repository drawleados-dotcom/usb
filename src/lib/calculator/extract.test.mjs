import assert from "node:assert/strict";
import { test } from "node:test";
import { validateInput } from "./engine.ts";
import { extractionSchema, findCorrections, foundNothing, readExtraction, sameText } from "./extract.ts";

const config = {
  settings: { baseMonths: 11, monthsPerFloor: 4, maxFloors: 4, parkingBay: 200, rangePercent: 8, loanRate: 8.5, loanYears: 20 },
  packages: [
    { name: "Basic", rate: 1899, parkingRate: 1800, badge: "" },
    { name: "Premium", rate: 2549, parkingRate: 2000, badge: "" },
  ],
  addons: [
    { name: "Solar", unit: "fixed", price: 150000, quantity: 1 },
    { name: "Sump", unit: "litre", price: 25, quantity: 10000 },
  ],
  phases: [{ name: "All", percent: 100 }],
};
const area = (amount, unit = "sqft") => ({ amount, length: null, width: null, unit });
const empty = {
  plot_area: null, built_up_area: null, built_up_scope: "unclear", floors: null, floors_unclear: false, parking_cars: null, package: null, extras: [], other_details: [],
};
const read = (values) => readExtraction(config, { ...empty, ...values });

test("maps a full description", () => {
  const result = read({
    plot_area: area(1200), built_up_area: area(1000), built_up_scope: "per_floor", floors: 2, parking_cars: 1, package: "Premium",
    extras: [{ name: "Solar", quantity: null }, { name: "Sump", quantity: 5000 }],
  });
  assert.deepEqual(result.values, {
    plotArea: 1200, builtUpArea: 1000, floors: 2, parkingCars: 1, package: 1, addons: [{ index: 0, quantity: 1 }, { index: 1, quantity: 5000 }],
  });
  assert.deepEqual(result.notes, []);
  assert.ok(validateInput(config, result.values).valid);
});

test("converts units and dimensions, keeping what was spoken", () => {
  const plot = { amount: null, length: 30, width: 40, unit: "sqft" };
  assert.equal(read({ plot_area: plot }).values.plotArea, 1200);
  assert.equal(read({ plot_area: plot }).spoken.plotArea, "30 × 40 ft");
  assert.equal(read({ plot_area: area(1, "ground") }).values.plotArea, 2400);
  assert.equal(read({ plot_area: area(100, "sqm") }).values.plotArea, 1076);
  assert.equal(read({ plot_area: area(3, "cent") }).values.plotArea, 1307);
});

test("divides a total area across the floors", () => {
  assert.equal(read({ built_up_area: area(2400), built_up_scope: "whole_building", floors: 2 }).values.builtUpArea, 1200);
  const unknown = read({ built_up_area: area(2400), built_up_scope: "whole_building" });
  assert.equal(unknown.values.builtUpArea, undefined);
  assert.equal(unknown.notes.length, 1);
});

test("recognises a spoken total the model wasn't sure about", () => {
  const raw = { ...empty, built_up_area: area(3000), floors: 3 };
  const perFloor = (text, scope = "unclear") => readExtraction(config, { ...raw, built_up_scope: scope }, text).values.builtUpArea;
  assert.equal(perFloor("ground plus two floors, total built up area 3000 sq.ft, luxury package"), 1000);
  assert.equal(perFloor("G+2 house, 3000 square feet in total"), 1000);
  assert.equal(perFloor("G+2 house, 3000 sq.ft"), 3000);
  assert.equal(perFloor("total three floors, 3000 sq.ft"), 3000);
  assert.equal(perFloor("total area is large, 3000 sq.ft on each floor", "per_floor"), 3000);
});

test("reads Tamil and Tanglish totals", () => {
  const perFloor = (text) => readExtraction(config, { ...empty, built_up_area: area(3000), floors: 3 }, text).values.builtUpArea;
  assert.equal(perFloor("G+2 வீடு, மொத்தம் 3,000 சதுர அடி"), 1000);
  assert.equal(perFloor("G+2 veedu, mothama 3000 square feet venum"), 1000);
  assert.equal(perFloor("மொத்தம் 3 floors, ஒவ்வொரு floor-க்கும் 3000 சதுர அடி"), 3000);
  assert.equal(perFloor("G+2 வீடு, 3000 சதுர அடி"), 3000);
});

test("asks to check a bare maadi count", () => {
  const result = read({ floors: 2, floors_unclear: true });
  assert.equal(result.values.floors, 2);
  assert.equal(result.notes.length, 1);
  assert.deepEqual(read({ floors: 2 }).notes, []);
});

test("keeps the cement example's unsupported details apart", () => {
  const result = read({ built_up_area: area(1200), other_details: ["Height: 10 ft", "Concrete ratio: 1:2:4"] });
  assert.equal(result.values.builtUpArea, 1200);
  assert.deepEqual(result.unused, ["Height: 10 ft", "Concrete ratio: 1:2:4"]);
  assert.equal(result.notes.length, 1);
});

test("flags values the calculator can't use", () => {
  const result = read({ plot_area: area(50), floors: 9, parking_cars: 7 });
  assert.equal(result.values.floors, undefined);
  assert.equal(result.values.parkingCars, undefined);
  assert.equal(result.notes.length, 3);
});

test("survives broken answers", () => {
  for (const raw of [null, "text", [], { plot_area: { unit: "constructor", amount: 5 }, extras: "x", floors: 1.5, package: "Gold" }]) {
    const result = readExtraction(config, raw);
    assert.ok(foundNothing(result));
  }
  assert.ok(!foundNothing(read({ floors: 1 })));
});

test("records what the visitor changed", () => {
  const extraction = read({ plot_area: area(1200), built_up_area: area(1000), floors: 1 });
  const input = { plotArea: 1200, builtUpArea: 900, floors: 1, parkingCars: 0, package: 0, addons: [{ index: 1, quantity: 100 }] };
  assert.deepEqual(findCorrections(config, extraction, input), [
    { field: "builtUpArea", extracted: "1,000 sq.ft", confirmed: "900 sq.ft" },
    { field: "parkingCars", extracted: null, confirmed: "0" },
    { field: "package", extracted: null, confirmed: "Basic" },
    { field: "addons", extracted: "None", confirmed: "Sump × 100" },
  ]);
});

test("builds a strict schema", () => {
  const check = (node) => {
    if (!node || typeof node !== "object") return;
    if (node.type === "object") {
      assert.equal(node.additionalProperties, false);
      assert.deepEqual(node.required, Object.keys(node.properties));
    }
    Object.values(node).forEach(check);
  };
  check(extractionSchema(config));
});

test("keeps the English translation and knows when it adds nothing", () => {
  assert.equal(readExtraction(config, { english: " I want a house. " }).english, "I want a house.");
  assert.equal("english" in readExtraction(config, {}), false);
  assert.equal(sameText("Ground plus one.", "ground plus one"), true);
  assert.equal(sameText("எனக்கு வீடு வேண்டும்", "I want a house"), false);
});
