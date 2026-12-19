import type { City } from "./City.ts";

export type Unit = "celsius" | "fahrenheit";

export interface AppData {
  cities: City[];
  defaultCityId: number | null;
  unit: Unit;
}
