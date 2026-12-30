import { fail, fromOtherSite, ok } from "@/lib/api";
import { readCalculation } from "@/lib/calculator/store";
import { readVisitor } from "@/lib/calculator/visitor";

/** One of the visitor's own calculations, with the rates used at the time. */
export async function GET(request: Request, { params }: RouteContext<"/api/calculator/calculations/[id]">) {
  if (fromOtherSite(request)) return fail("This can only be used from our website.", 403);
  const visitor = await readVisitor();
  try {
    const calculation = visitor ? readCalculation((await params).id, visitor) : null;
    return calculation ? ok(calculation) : fail("This estimate wasn’t found.", 404);
  } catch (error) {
    console.error("Reading a calculation failed", error);
    return fail("This estimate couldn’t be loaded.", 503);
  }
}
