import type { Unit } from "../types/AppData.ts";
import type { City } from "../types/City.ts";
import { WEATHER_DESCRIPTIONS } from "./constants.ts";

export function describeCity(city: City): string {
  return `${city.name}${city.admin1 ? `, ${city.admin1}` : ""}, ${city.country}`;
}

export function describeWeather(code: number): string {
  return WEATHER_DESCRIPTIONS[code] ?? `Código desconocido (${code})`;
}

export function unitLabel(unit: Unit): string {
  return unit === "fahrenheit" ? "°F" : "°C";
}

const dayFormatter = new Intl.DateTimeFormat("es", {
  weekday: "short",
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

export function formatDay(date: string): string {
  const time = new Date(`${date}T12:00:00Z`).getTime();
  if (Number.isNaN(time)) return date;
  const formatted = dayFormatter.format(new Date(time));
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}
