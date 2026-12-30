import "server-only";
import fs from "node:fs";
import path from "node:path";
import { listPosts } from "@/lib/blog/store";
import { IMAGE } from "@/lib/content/patterns";
import { allPanels } from "@/lib/content/panels";
import { readContent } from "@/lib/content/store";
import { dataDir, db } from "@/lib/db";

export type MediaItem = { src: string; label: string; size: number; createdAt: number; original: boolean };

export const uploadsDir = path.join(dataDir, "uploads");
const publicImages = path.join(/*turbopackIgnore: true*/ process.cwd(), "public", "images");

const readFolder = (folder: string) =>
  fs.existsSync(folder) ? fs.readdirSync(folder).map((name) => ({ name, stat: fs.statSync(path.join(folder, name)) })) : [];

/** Uploaded photos first, newest first, then the photos that came with the website. */
export function listMedia(): MediaItem[] {
  const labels = new Map(db().prepare("SELECT name, label FROM media").all().map((row) => [String(row.name), String(row.label)]));
  const uploads = readFolder(uploadsDir)
    .filter(({ name }) => /^[a-f0-9]{32}\.webp$/.test(name))
    .map(({ name, stat }) => ({
      src: `/uploads/${name}`,
      label: labels.get(name) ?? "Photo",
      size: stat.size,
      createdAt: stat.mtimeMs,
      original: false,
    }))
    .sort((a, b) => b.createdAt - a.createdAt);
  const originals = readFolder(publicImages)
    .filter(({ name }) => /^[\w-]+\.(png|jpg|webp)$/.test(name))
    .map(({ name, stat }) => ({ src: `/images/${name}`, label: name, size: stat.size, createdAt: 0, original: true }));
  return [...uploads, ...originals];
}

/** The file behind a photo's address, or null when it is missing. */
export async function readMediaFile(src: string) {
  if (!IMAGE.test(src)) return null;
  const folder = src.startsWith("/uploads/") ? uploadsDir : publicImages;
  return fs.promises.readFile(path.join(folder, path.basename(src))).catch(() => null);
}

/** Where each photo is used, by address. */
export function readMediaUsage() {
  const usage: Record<string, string[]> = {};
  const add = (src: unknown, place: string) => {
    if (typeof src !== "string" || !src) return;
    usage[src] ??= [];
    if (!usage[src].includes(place)) usage[src].push(place);
  };
  const content = readContent();
  for (const { title, panel } of allPanels)
    for (const part of panel.parts)
      for (const row of [content[part.key]].flat() as Record<string, unknown>[])
        for (const field of part.fields) if (field.type === "image") add(row[field.name], title);
  for (const post of listPosts()) {
    add(post.image, `Blog post: ${post.title}`);
    for (const [src] of JSON.stringify(post.body).matchAll(/\/(?:images|uploads)\/[\w-]+\.\w+/g)) add(src, `Blog post: ${post.title}`);
  }
  return usage;
}
