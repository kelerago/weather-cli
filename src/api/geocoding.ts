import { GEOCODING_RESULTS, GEOCODING_URL } from "../utils/constants.ts";
import { fetchJson } from "./http.ts";

export interface GeoResult {
  id: number;
  name: string;
  admin1?: string;
  country: string;
  latitude: number;
  longitude: number;
}

export async function searchCities(query: string): Promise<GeoResult[]> {
  const params = new URLSearchParams({
    name: query,
    count: String(GEOCODING_RESULTS),
    language: "es",
    format: "json",
  });
  return parseGeocoding(await fetchJson(`${GEOCODING_URL}?${params.toString()}`));
}

function parseGeocoding(raw: unknown): GeoResult[] {
  if (typeof raw !== "object" || raw === null) return [];
  const results = (raw as Record<string, unknown>)["results"];
  if (!Array.isArray(results)) return [];
  return results.filter(isGeoResult);
}

function isGeoResult(value: unknown): value is GeoResult {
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
