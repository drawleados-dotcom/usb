import "server-only";
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

/** Holds the database and uploaded photos. Back this folder up. */
export const dataDir = path.resolve(
  /*turbopackIgnore: true*/ process.env.DATA_DIR ?? path.join(/*turbopackIgnore: true*/ process.cwd(), "data"),
);
const file = path.join(dataDir, "site.db");

const store = globalThis as unknown as { siteDb?: DatabaseSync };

export const hasDb = () => Boolean(store.siteDb) || fs.existsSync(file);

export function db() {
  if (store.siteDb) return store.siteDb;
  fs.mkdirSync(dataDir, { recursive: true });
  const connection = new DatabaseSync(file);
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
  `);
  store.siteDb = connection;
  return connection;
}
