import "server-only";
import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db } from "@/lib/db";
import { SESSION_COOKIE } from "./cookie";

const SESSION_MS = 7 * 24 * 60 * 60 * 1000;

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

const derive = (password: string, salt: Buffer) =>
  new Promise<Buffer>((resolve, reject) =>
    scrypt(password, salt, 64, { N: 2 ** 15, r: 8, p: 3, maxmem: 64 * 1024 * 1024 }, (error, key) =>
      error ? reject(error) : resolve(key),
    ),
  );

export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  return `${salt.toString("hex")}:${(await derive(password, salt)).toString("hex")}`;
}

export async function verifyPassword(password: string, stored: string) {
  const [salt, key] = stored.split(":").map((part) => Buffer.from(part, "hex"));
  return timingSafeEqual(await derive(password, salt), key);
}

export function readAdmin() {
  const row = db().prepare("SELECT email, password FROM admin WHERE id = 1").get();
  return row ? { email: String(row.email), password: String(row.password) } : null;
}

export async function startSession() {
  const token = randomBytes(32).toString("base64url");
  const expires = Date.now() + SESSION_MS;
  db().prepare("DELETE FROM sessions WHERE expires_at < ?").run(Date.now());
  db().prepare("INSERT INTO sessions (token, expires_at) VALUES (?, ?)").run(hashToken(token), expires);
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: new Date(expires),
  });
}

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) db().prepare("DELETE FROM sessions WHERE token = ?").run(hashToken(token));
  jar.delete(SESSION_COOKIE);
}

export const SIGNED_OUT = "You've been signed out. Sign in again in another tab, then retry.";

/** The signed-in admin, or null. */
export const getAdmin = cache(async () => {
  await io(); // never read sessions while prerendering
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const session = db()
    .prepare("SELECT 1 FROM sessions WHERE token = ? AND expires_at > ?")
    .get(hashToken(token), Date.now());
  const admin = session ? readAdmin() : null;
  return admin && { email: admin.email };
});

/** Call in every admin page and action. */
export async function requireAdmin() {
  return (await getAdmin()) ?? redirect("/admin/login");
}
