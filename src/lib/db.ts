import "server-only";
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

/** Holds the leads, content, blog posts and uploaded photos. Back this folder up. */
export const dataDir = path.resolve(
  /*turbopackIgnore: true*/ process.env.DATA_DIR ?? path.join(/*turbopackIgnore: true*/ process.cwd(), "data"),
);
const file = path.join(dataDir, "site.db");

const store = globalThis as unknown as { siteDb?: DatabaseSync };
/** Resets when this file changes in development, so new tables appear without a restart. */
let ready = false;

/** Where leads come from. Links and referrers are matched against `terms`. */
const defaultSources = [
  ["Direct", "", "direct"],
  ["Google Ads", "google-ads, google_ads, adwords, gclid, gbraid, wbraid", null],
  ["Google Search", "google, google.", null],
  ["Facebook", "facebook, fb, meta, facebook.com, fb.com", null],
  ["Instagram", "instagram, ig, instagram.com", null],
  ["YouTube", "youtube, youtube.com, youtu.be", null],
  ["WhatsApp", "whatsapp, whatsapp.com, wa.me", null],
  ["Phone call", "", null],
  ["Walk-in", "", null],
  ["Referral", "referral", null],
  ["Other", "", "other"],
] as const;

export const hasDb = () => Boolean(store.siteDb) || fs.existsSync(file);

export function db() {
  if (store.siteDb && ready) return store.siteDb;
  fs.mkdirSync(dataDir, { recursive: true });
  const connection = store.siteDb ?? new DatabaseSync(file);
  connection.exec(`
    PRAGMA busy_timeout = 5000;
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS content (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS admin (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      email TEXT NOT NULL,
      password TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      expires_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS lead_sources (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL UNIQUE,
      terms TEXT NOT NULL,
      fixed TEXT UNIQUE
    );
    CREATE TABLE IF NOT EXISTS leads (
      id INTEGER PRIMARY KEY,
      created_at INTEGER NOT NULL,
      status TEXT NOT NULL,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL,
      message TEXT NOT NULL,
      answers TEXT NOT NULL,
      notes TEXT NOT NULL,
      form TEXT NOT NULL,
      page TEXT NOT NULL,
      source_id INTEGER REFERENCES lead_sources (id) ON DELETE SET NULL,
      utm_source TEXT NOT NULL,
      utm_medium TEXT NOT NULL,
      utm_campaign TEXT NOT NULL,
      referrer TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS leads_created ON leads (created_at);
    CREATE TABLE IF NOT EXISTS media (
      name TEXT PRIMARY KEY,
      label TEXT NOT NULL,
      created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS posts (
      id INTEGER PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      excerpt TEXT NOT NULL,
      image TEXT NOT NULL,
      alt TEXT NOT NULL,
      category TEXT NOT NULL,
      author TEXT NOT NULL,
      date TEXT NOT NULL,
      status TEXT NOT NULL,
      body TEXT NOT NULL,
      seo_title TEXT NOT NULL,
      seo_description TEXT NOT NULL,
      updated_at INTEGER NOT NULL
    );
  `);
  if (!connection.prepare("SELECT 1 FROM lead_sources").get()) {
    const insert = connection.prepare("INSERT OR IGNORE INTO lead_sources (name, terms, fixed) VALUES (?, ?, ?)");
    for (const source of defaultSources) insert.run(...source);
  }
  store.siteDb = connection;
  ready = true;
  return connection;
}
