import type { Content } from "@/lib/content/defaults";
import type { CalculatorConfig } from "./engine";

/** Rates come from the admin panel. */
export const calculatorConfig = (content: Content): CalculatorConfig => ({
  settings: content.calculator,
  packages: content.calculatorPackages,
  addons: content.calculatorAddons,
  phases: content.calculatorPhases,
});
