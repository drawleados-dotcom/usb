import { connection } from "next/server";
import sharp from "sharp";
import { defaultContent } from "@/lib/content/defaults";
import { readContent } from "@/lib/content/store";
import { readMediaFile } from "@/lib/media/store";

const SIZE = 96;

/** The tab icon chosen in Settings, as a square. White behind it keeps dark logos visible in dark browsers. */
export async function GET() {
  await connection(); // read the saved icon on every request, not at build time
  const file = (await readMediaFile(readContent().seo.favicon)) ?? (await readMediaFile(defaultContent.seo.favicon));
  if (!file) return new Response("Not found", { status: 404 });
  const icon = await sharp(file)
    .resize({ width: SIZE, height: SIZE, fit: "contain", background: "#ffffff" })
    .flatten({ background: "#ffffff" })
    .png()
    .toBuffer();
  return new Response(new Uint8Array(icon), {
    headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=3600" },
  });
}
