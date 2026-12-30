import { fail, fromOtherSite, ok, readJson } from "@/lib/api";
import { calculatorConfig } from "@/lib/calculator/config";
import { validateInput } from "@/lib/calculator/engine";
import { readInput } from "@/lib/calculator/request";
import { getContent } from "@/lib/content/store";

/** Checks inputs without calculating or saving. */
export async function POST(request: Request) {
  if (fromOtherSite(request)) return fail("This can only be used from our website.", 403);
  const body = await readJson(request);
  if (!body) return fail("Your details couldn’t be read. Please try again.", 400);
  const { valid, errors, input } = validateInput(calculatorConfig(await getContent()), readInput(body.input));
  return ok(valid ? { valid, errors, input } : { valid, errors });
}
