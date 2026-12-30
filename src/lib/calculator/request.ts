import "server-only";
import { isObject } from "@/lib/api";
import type { RawInput } from "./engine";

/** Shapes an untrusted request into calculator inputs, ready for `validateInput`. */
export function readInput(value: unknown): RawInput {
  const raw = isObject(value) ? value : {};
  const seen = new Set<number>();
  const addons = (Array.isArray(raw.addons) ? raw.addons.slice(0, 100) : []).flatMap((addon) => {
    const index = isObject(addon) ? addon.index : null;
    if (typeof index !== "number" || !Number.isInteger(index) || index < 0 || seen.has(index)) return [];
    seen.add(index);
    return [{ index, quantity: (addon as { quantity?: unknown }).quantity }];
  });
  return {
    plotArea: raw.plotArea,
    builtUpArea: raw.builtUpArea,
    parkingCars: raw.parkingCars,
    floors: raw.floors,
    package: raw.package,
    addons,
  };
}
