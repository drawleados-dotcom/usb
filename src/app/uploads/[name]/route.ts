import fs from "node:fs/promises";
import path from "node:path";
import { dataDir } from "@/lib/db";

export async function GET(_: Request, { params }: RouteContext<"/uploads/[name]">) {
  const { name } = await params;
  if (!/^[a-f0-9]{32}\.webp$/.test(name)) return new Response("Not found", { status: 404 });
  try {
    const file = await fs.readFile(path.join(dataDir, "uploads", name));
    return new Response(new Uint8Array(file), {
      headers: {
        "Content-Type": "image/webp",
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
