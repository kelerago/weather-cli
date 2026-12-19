import type { City } from "../types/City.ts";
import { colorize, type Color } from "../utils/colors.ts";
import { describeCity } from "../utils/format.ts";
import { showError, showCityList } from "./output.ts";

export function ask(message: string, color?: Color): string | null {
  return prompt(color ? colorize(color, message) : message);
}

export function selectCity(cities: City[], title: string): City | null {
  console.log(title);
  showCityList(cities);
  const input = ask("  Número de ciudad: ");
  if (input === null) return null;
  const selection = Number(input.trim());
  if (!Number.isInteger(selection) || selection < 1 || selection > cities.length) {
    showError("Opción inválida.");
    return null;
  }
  return cities[selection - 1] ?? null;
}
