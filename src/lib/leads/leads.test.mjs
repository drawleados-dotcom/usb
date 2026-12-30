import assert from "node:assert/strict";
import test from "node:test";
import { toCsv } from "./csv.ts";
import { readSubmission } from "./form.ts";
import { matchSource } from "./sources.ts";

const sources = [
  { id: 1, terms: "", fixed: "direct" },
  { id: 2, terms: "google-ads, gclid", fixed: null },
  { id: 3, terms: "google, google.", fixed: null },
  { id: 4, terms: "facebook, facebook.com", fixed: null },
  { id: 9, terms: "", fixed: "other" },
];
const from = (visit) => matchSource(sources, { source: "", medium: "", campaign: "", click: "", referrer: "", ...visit });

test("finds the source of a lead", () => {
  assert.equal(from({}), 1);
  assert.equal(from({ click: "gclid", source: "google" }), 2);
  assert.equal(from({ source: "Facebook", referrer: "www.google.com" }), 4);
  assert.equal(from({ referrer: "www.google.co.in" }), 3);
  assert.equal(from({ referrer: "l.facebook.com" }), 4);
  assert.equal(from({ referrer: "notfacebook.com" }), 9);
  assert.equal(from({ source: "newsletter" }), 9);
});

const fields = [
  { label: "Your name", type: "name", required: "yes", options: "" },
  { label: "Phone", type: "phone", required: "yes", options: "" },
  { label: "Other phone", type: "phone", required: "no", options: "" },
  { label: "Plan", type: "select", required: "no", options: "Home\nInterior" },
];

test("reads a form and keeps extra answers", () => {
  const { lead, errors } = readSubmission(fields, { "Your name": " Asha ", Phone: "+91 98765 43210", "Other phone": "044 1234 5678", Plan: "Home", hack: "x" });
  assert.deepEqual(errors, {});
  assert.deepEqual([lead.name, lead.phone], ["Asha", "+91 98765 43210"]);
  assert.deepEqual(lead.answers, [{ label: "Other phone", value: "044 1234 5678" }, { label: "Plan", value: "Home" }]);
});

test("reports missing and wrong answers", () => {
  const { errors } = readSubmission(fields, { Phone: "12", Plan: "Boat" });
  assert.deepEqual(Object.keys(errors), ["Your name", "Phone", "Plan"]);
});

test("exports safely to a spreadsheet", () => {
  assert.equal(toCsv([["+91 98765", '=HYPERLINK("x")', 'a "b", c']]), '\uFEFF+91 98765,"\'=HYPERLINK(""x"")","a ""b"", c"\r\n');
});
