import type { AppData } from "../types/AppData.ts";
import type { City } from "../types/City.ts";

export function parseCities(raw: unknown): City[] {
  return Array.isArray(raw) ? raw.filter(isCity) : [];
}

export function parseDefaultCityId(raw: unknown, cities: City[]): number | null {
  if (typeof raw !== "number") return null;
  return cities.some((city) => city.id === raw) ? raw : null;
}

export function findDefaultCity(data: AppData): City | undefined {
  return data.cities.find((city) => city.id === data.defaultCityId);
}

export function registerCity(data: AppData, city: City): boolean {
  if (data.cities.some((existing) => existing.id === city.id)) return false;
  data.cities.push(city);
  if (data.defaultCityId === null) data.defaultCityId = city.id;
  return true;
}

export function deleteCity(data: AppData, id: number): void {
  data.cities = data.cities.filter((city) => city.id !== id);
  if (data.defaultCityId === id) data.defaultCityId = null;
}

export function setDefaultCityId(data: AppData, id: number): void {
  data.defaultCityId = id;
}

function isCity(value: unknown): value is City {
  if (typeof value !== "object" || value === null) return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item["id"] === "number" &&
    typeof item["name"] === "string" &&
    typeof item["country"] === "string" &&
    typeof item["latitude"] === "number" &&
    typeof item["longitude"] === "number"
  );
}
