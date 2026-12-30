import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";

const MIN_KEY = 20;
const isDevelopment = process.env.NODE_ENV === "development";

/** A live server needs ADMIN_SETUP_KEY, so a stranger can't claim the first account. */
const setupKey = () => {
  const key = process.env.ADMIN_SETUP_KEY?.trim() ?? "";
  return key.length >= MIN_KEY ? key : null;
};

export const needsSetupKey = !isDevelopment;
export const canSetUp = () => isDevelopment || setupKey() !== null;

const digest = (value: string) => createHash("sha256").update(value).digest();

export function checkSetupKey(value: string) {
  if (isDevelopment) return true;
  const key = setupKey();
  return key !== null && timingSafeEqual(digest(value.trim()), digest(key));
}
