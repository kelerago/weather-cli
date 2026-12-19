import type { AppData, Unit } from "../types/AppData.ts";

export const DEFAULT_UNIT: Unit = "celsius";

export function parseUnit(raw: unknown): Unit {
  return raw === "fahrenheit" ? "fahrenheit" : DEFAULT_UNIT;
}

export function setUnit(data: AppData, unit: Unit): void {
  data.unit = unit;
}
