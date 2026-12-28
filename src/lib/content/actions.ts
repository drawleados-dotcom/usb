"use server";

import { randomBytes } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { updateTag } from "next/cache";
import sharp from "sharp";
import { getAdmin } from "@/lib/auth/session";
import { dataDir } from "@/lib/db";
import { findSection, validateSection, type FieldErrors } from "./schema";
import { CONTENT_TAG, writeSection } from "./store";

const SIGNED_OUT = "You've been signed out. Sign in again in another tab, then retry.";
const MAX_UPLOAD = 8 * 1024 * 1024;

export async function saveSection(key: string, input: unknown): Promise<{ error?: string; errors?: FieldErrors }> {
  if (!(await getAdmin())) return { error: SIGNED_OUT };
  const section = findSection(key);
  if (!section) return { error: "Unknown section." };

  const { value, errors } = validateSection(section, input);
  if (Object.keys(errors).length) return { error: errors._ ?? "Fix the highlighted fields, then save again.", errors };

  writeSection(section.key, value);
  updateTag(CONTENT_TAG);
  return {};
}

export async function uploadImage(form: FormData): Promise<{ error?: string; src?: string }> {
  if (!(await getAdmin())) return { error: SIGNED_OUT };
  const file = form.get("file");
  if (!(file instanceof File) || !file.size) return { error: "Choose a photo." };
  if (file.size > MAX_UPLOAD) return { error: "Photos can be up to 8 MB." };

  try {
    // Re-encoding proves it is an image and drops location data.
    const image = sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 60_000_000 });
    const { format } = await image.metadata();
    if (!format || !["jpeg", "png", "webp"].includes(format)) return { error: "Use a JPG, PNG or WebP photo." };
    const output = await image
      .rotate()
      .resize({ width: 2400, height: 2400, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 85 })
      .toBuffer();
    const name = `${randomBytes(16).toString("hex")}.webp`;
    const folder = path.join(dataDir, "uploads");
    await fs.mkdir(folder, { recursive: true });
    await fs.writeFile(path.join(folder, name), output);
    return { src: `/uploads/${name}` };
  } catch (error) {
    console.error("Photo upload failed", error);
    return { error: "This photo couldn't be read. Try another file." };
  }
}
