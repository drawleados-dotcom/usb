import "server-only";
import { randomUUID } from "node:crypto";
import { db } from "@/lib/db";
import { calculate, type CalculatorConfig, type CalculatorInput, type Estimate } from "./engine";
import type { Correction, Extraction } from "./extract";

export const CALCULATOR = "house-construction-cost";
/** Raise this when a formula changes, so old records show how they were worked out. */
const FORMULA_VERSION = "1";
const units = { plotArea: "sq.ft", builtUpArea: "sq.ft per floor", money: "INR", duration: "months" };

let ready = false;

function open() {
  const connection = db();
  if (ready) return connection;
  connection.exec(`
    CREATE TABLE IF NOT EXISTS voice_inputs (
      id TEXT PRIMARY KEY,
      visitor TEXT NOT NULL,
      calculator TEXT NOT NULL,
      transcript TEXT NOT NULL,
      edited_text TEXT,
      extracted TEXT,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS calculations (
      id TEXT PRIMARY KEY,
      visitor TEXT NOT NULL,
      calculator TEXT NOT NULL,
      formula_version TEXT NOT NULL,
      method TEXT NOT NULL CHECK (method IN ('manual', 'voice')),
      transcript TEXT,
      edited_text TEXT,
      extracted TEXT,
      corrections TEXT,
      input TEXT NOT NULL,
      units TEXT NOT NULL,
      rates TEXT NOT NULL,
      result TEXT NOT NULL,
      total INTEGER NOT NULL,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS calculations_visitor ON calculations (visitor, created_at);
    CREATE INDEX IF NOT EXISTS calculations_created ON calculations (created_at);
  `);
  ready = true;
  return connection;
}

export type VoiceInput = { id: string; transcript: string; editedText: string | null; extraction: Extraction | null };

export function insertVoice(visitor: string, transcript: string) {
  const id = randomUUID();
  const now = Date.now();
  open()
    .prepare("INSERT INTO voice_inputs (id, visitor, calculator, transcript, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)")
    .run(id, visitor, CALCULATOR, transcript, now, now);
  return id;
}

export function readVoice(id: string, visitor: string): VoiceInput | null {
  const row = open().prepare("SELECT * FROM voice_inputs WHERE id = ? AND visitor = ?").get(id, visitor);
  return row
    ? {
        id,
        transcript: String(row.transcript),
        editedText: row.edited_text === null ? null : String(row.edited_text),
        extraction: row.extracted === null ? null : JSON.parse(String(row.extracted)),
      }
    : null;
}

/** The original transcript is never changed. An edited version is kept beside it. */
export const saveExtraction = (id: string, editedText: string | null, extraction: Extraction) =>
  open()
    .prepare("UPDATE voice_inputs SET edited_text = ?, extracted = ?, updated_at = ? WHERE id = ?")
    .run(editedText, JSON.stringify(extraction), Date.now(), id);

export type CalculationSummary = {
  id: string;
  createdAt: number;
  method: "manual" | "voice";
  total: number;
  floors: number;
  totalArea: number;
  package: string;
  transcript: string | null;
  /** What was said, in English. */
  english: string | null;
};

export type Calculation = CalculationSummary & {
  updatedAt: number;
  calculator: string;
  formulaVersion: string;
  editedText: string | null;
  extraction: Extraction | null;
  corrections: Correction[] | null;
  input: CalculatorInput;
  units: Record<string, string>;
  rates: CalculatorConfig;
  result: Estimate;
};

type NewCalculation = {
  visitor: string;
  rates: CalculatorConfig;
  input: CalculatorInput;
  result: ReturnType<typeof calculate>;
  voice: VoiceInput | null;
  corrections: Correction[] | null;
};

/** Always a new record. Earlier calculations are never overwritten. */
export function insertCalculation({ visitor, rates, input, result, voice, corrections }: NewCalculation) {
  const id = randomUUID();
  const now = Date.now();
  open()
    .prepare(
      `INSERT INTO calculations (id, visitor, calculator, formula_version, method, transcript, edited_text, extracted, corrections, input, units, rates, result, total, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      id, visitor, CALCULATOR, FORMULA_VERSION, voice ? "voice" : "manual", voice?.transcript ?? null, voice?.editedText ?? null,
      voice?.extraction ? JSON.stringify(voice.extraction) : null, corrections ? JSON.stringify(corrections) : null,
      JSON.stringify(input), JSON.stringify(units), JSON.stringify(rates), JSON.stringify(result), Math.round(result.total), now, now,
    );
  return { id, createdAt: now };
}

type Row = Record<string, unknown>;
const json = (value: unknown) => (value === null ? null : JSON.parse(String(value)));

function toCalculation(row: Row): Calculation {
  const input: CalculatorInput = json(row.input);
  const rates: CalculatorConfig = json(row.rates);
  const result: Estimate = json(row.result);
  const extraction: Extraction | null = json(row.extracted);
  return {
    id: String(row.id),
    createdAt: Number(row.created_at),
    updatedAt: Number(row.updated_at),
    method: row.method === "voice" ? "voice" : "manual",
    total: Number(row.total),
    floors: input.floors,
    totalArea: result.totalArea,
    package: rates.packages[input.package].name,
    calculator: String(row.calculator),
    formulaVersion: String(row.formula_version),
    transcript: row.transcript === null ? null : String(row.transcript),
    editedText: row.edited_text === null ? null : String(row.edited_text),
    extraction,
    english: extraction?.english ?? null,
    corrections: json(row.corrections),
    input,
    units: json(row.units),
    rates,
    result,
  };
}

const summary = ({ id, createdAt, method, total, floors, totalArea, package: plan, transcript, english }: Calculation): CalculationSummary => ({
  id, createdAt, method, total, floors, totalArea, package: plan, transcript, english,
});

/** `visitor` null lists everyone's, for the admin panel. */
export function listCalculations(visitor: string | null, limit: number, offset = 0) {
  const where = visitor === null ? "" : "WHERE visitor = ?";
  return open()
    .prepare(`SELECT * FROM calculations ${where} ORDER BY created_at DESC, rowid DESC LIMIT ? OFFSET ?`)
    .all(...(visitor === null ? [] : [visitor]), limit, offset)
    .map((row) => summary(toCalculation(row)));
}

export const countCalculations = () => Number(open().prepare("SELECT count(*) AS total FROM calculations").get()!.total);

export function readCalculation(id: string, visitor: string | null) {
  const row = open().prepare("SELECT * FROM calculations WHERE id = ?").get(id);
  return row && (visitor === null || row.visitor === visitor) ? toCalculation(row) : null;
}

/** Adds a translation to a record made before they were saved automatically. Nothing else changes. */
export const saveEnglish = (id: string, extraction: Extraction, english: string) =>
  open()
    .prepare("UPDATE calculations SET extracted = ?, updated_at = ? WHERE id = ?")
    .run(JSON.stringify({ ...extraction, english }), Date.now(), id);
