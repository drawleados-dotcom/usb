import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE = "usb_visitor";
const YEAR = 365 * 24 * 60 * 60;

const hash = (token: string) => createHash("sha256").update(token).digest("hex");

/** Visitors have no accounts, so a private cookie links them to their own calculations. Only its hash is stored. */
export async function readVisitor() {
  const token = (await cookies()).get(COOKIE)?.value;
  return token ? hash(token) : null;
}

export async function ensureVisitor() {
  const known = await readVisitor();
  if (known) return known;
  const token = randomBytes(32).toString("base64url");
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: YEAR,
  });
  return hash(token);
}
