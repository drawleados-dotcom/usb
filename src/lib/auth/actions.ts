"use server";

import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { endSession, hashPassword, readAdmin, requireAdmin, startSession, verifyPassword } from "./session";
import { canSetUp, checkSetupKey } from "./setup-key";

export type FormState = { error?: string; success?: string; email?: string };

const MIN_PASSWORD = 10;
const MAX_FAILS = 5;
const LOCK_MS = 60_000;
const attempts = { fails: 0, lockedUntil: 0 };

const read = (form: FormData, name: string) => {
  const value = form.get(name);
  return typeof value === "string" ? value.slice(0, 200) : "";
};

const isEmail = (value: string) => /^\S+@\S+\.\S+$/.test(value);

const checkNewPassword = (password: string, repeat: string) => {
  if (password.length < MIN_PASSWORD) return `Use at least ${MIN_PASSWORD} characters for the password.`;
  if (password !== repeat) return "The two passwords don't match.";
};

/** First account only. A live server also asks for ADMIN_SETUP_KEY. */
export async function setup(_: FormState, form: FormData): Promise<FormState> {
  if (!canSetUp() || readAdmin()) redirect("/admin/login");
  const email = read(form, "email").trim().toLowerCase();
  if (!isEmail(email)) return { error: "Enter a valid email address.", email };
  const password = read(form, "password");
  const error = checkNewPassword(password, read(form, "repeat"));
  if (error) return { error, email };
  if (attempts.lockedUntil > Date.now()) return { error: "Too many attempts. Wait a minute and try again.", email };
  if (!checkSetupKey(read(form, "key"))) {
    if (++attempts.fails >= MAX_FAILS) {
      attempts.fails = 0;
      attempts.lockedUntil = Date.now() + LOCK_MS;
    }
    return { error: "Wrong setup key.", email };
  }
  attempts.fails = 0;
  const hash = await hashPassword(password);
  const { changes } = db().prepare("INSERT OR IGNORE INTO admin (id, email, password) VALUES (1, ?, ?)").run(email, hash);
  if (!changes) redirect("/admin/login");
  await startSession();
  redirect("/admin");
}

export async function login(_: FormState, form: FormData): Promise<FormState> {
  const email = read(form, "email").trim().toLowerCase();
  if (attempts.lockedUntil > Date.now()) return { error: "Too many attempts. Wait a minute and try again.", email };

  const admin = readAdmin();
  if (!admin) return { error: "No admin account exists yet.", email };
  // Counted before the slow check so parallel guesses can't slip past the limit.
  if (++attempts.fails >= MAX_FAILS) {
    attempts.fails = 0;
    attempts.lockedUntil = Date.now() + LOCK_MS;
  }
  const passwordOk = await verifyPassword(read(form, "password"), admin.password);
  if (!passwordOk || email !== admin.email) return { error: "Wrong email or password.", email };

  attempts.fails = 0;
  attempts.lockedUntil = 0;
  await startSession();
  redirect("/admin");
}

export async function logout() {
  await endSession();
  redirect("/admin/login");
}

export async function changeEmail(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const email = read(form, "email").trim().toLowerCase();
  if (!isEmail(email)) return { error: "Enter a valid email address.", email };
  const admin = readAdmin();
  if (!admin || !(await verifyPassword(read(form, "current"), admin.password))) return { error: "Your current password is wrong.", email };
  db().prepare("UPDATE admin SET email = ? WHERE id = 1").run(email);
  return { success: "Sign-in email changed.", email };
}

export async function changePassword(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const admin = readAdmin();
  if (!admin || !(await verifyPassword(read(form, "current"), admin.password)))
    return { error: "Your current password is wrong." };
  const password = read(form, "password");
  const error = checkNewPassword(password, read(form, "repeat"));
  if (error) return { error };
  db().prepare("UPDATE admin SET password = ? WHERE id = 1").run(await hashPassword(password));
  // Sign out every other device.
  db().prepare("DELETE FROM sessions").run();
  await startSession();
  return { success: "Password changed. Other devices are signed out." };
}
