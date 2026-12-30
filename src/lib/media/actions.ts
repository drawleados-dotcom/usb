"use server";

import { randomBytes } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { refresh } from "next/cache";
import sharp from "sharp";
import { getAdmin, SIGNED_OUT } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { listMedia, readMediaUsage, uploadsDir, type MediaItem } from "./store";

const MAX_UPLOAD = 8 * 1024 * 1024;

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
    await fs.mkdir(uploadsDir, { recursive: true });
    await fs.writeFile(path.join(uploadsDir, name), output);
    db().prepare("INSERT INTO media (name, label, created_at) VALUES (?, ?, ?)").run(name, file.name.slice(0, 120) || "Photo", Date.now());
    return { src: `/uploads/${name}` };
  } catch (error) {
    console.error("Photo upload failed", error);
    return { error: "This photo couldn't be read. Try another file." };
  }
}

export async function loadMedia(): Promise<MediaItem[] | null> {
  return (await getAdmin()) ? listMedia() : null;
}

export async function deleteMedia(src: string): Promise<{ error?: string }> {
  if (!(await getAdmin())) return { error: SIGNED_OUT };
  const name = /^\/uploads\/([a-f0-9]{32}\.webp)$/.exec(String(src))?.[1];
  if (!name) return { error: "Only uploaded photos can be deleted." };
  const places = readMediaUsage()[src];
  if (places) return { error: `This photo is used in ${places.join(", ")}. Replace it there first.` };
  await fs.rm(path.join(uploadsDir, name), { force: true });
  db().prepare("DELETE FROM media WHERE name = ?").run(name);
  refresh();
  return {};
}
