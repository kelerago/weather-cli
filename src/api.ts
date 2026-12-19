import type { City, Unit } from "./storage.ts";

export interface GeoResult {
  id: number;
  name: string;
  admin1?: string;
  country: string;
  latitude: number;
  longitude: number;
}

export interface Weather {
  temperature: number;
  apparentTemperature: number;
  humidity: number;
  windSpeed: number;
  code: number;
  tempUnit: string;
  humidityUnit: string;
  windUnit: string;
}

const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";
const TIMEOUT_MS = 10_000;

export async function searchCities(query: string): Promise<GeoResult[]> {
  const params = new URLSearchParams({
    name: query,
    count: "5",
    language: "es",
    format: "json",
  });
  return parseGeocoding(await fetchJson(`${GEOCODING_URL}?${params.toString()}`));
}

export async function getWeather(city: City, unit: Unit): Promise<Weather> {
  const params = new URLSearchParams({
    latitude: String(city.latitude),
    longitude: String(city.longitude),
    current: "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m",
    timezone: "auto",
  });
  if (unit === "fahrenheit") params.set("temperature_unit", "fahrenheit");
  return parseForecast(await fetchJson(`${FORECAST_URL}?${params.toString()}`), unit);
}

async function fetchJson(url: string): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  } catch (error) {
    if (error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError")) {
      throw new Error("La consulta a Open-Meteo tardó demasiado. Inténtalo de nuevo.");
    }
    throw new Error("No se pudo conectar con Open-Meteo. Inténtalo de nuevo.");
  }
  if (!response.ok) {
    throw new Error(`Open-Meteo respondió con error (HTTP ${response.status}).`);
  }
  return (await response.json()) as unknown;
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

function parseForecast(raw: unknown, unit: Unit): Weather {
  if (typeof raw !== "object" || raw === null) {
    throw new Error("Open-Meteo devolvió una respuesta inesperada.");
  }
  const body = raw as Record<string, unknown>;
  const current = body["current"];
  const units = body["current_units"];
  if (typeof current !== "object" || current === null) {
    throw new Error("Open-Meteo devolvió una respuesta inesperada.");
  }
  const c = current as Record<string, unknown>;
  if (
    typeof c["temperature_2m"] !== "number" ||
    typeof c["relative_humidity_2m"] !== "number" ||
    typeof c["apparent_temperature"] !== "number" ||
    typeof c["weather_code"] !== "number" ||
    typeof c["wind_speed_10m"] !== "number"
  ) {
    throw new Error("Open-Meteo devolvió una respuesta inesperada.");
  }
  const u = typeof units === "object" && units !== null ? (units as Record<string, unknown>) : {};
  return {
    temperature: c["temperature_2m"],
    apparentTemperature: c["apparent_temperature"],
    humidity: c["relative_humidity_2m"],
    windSpeed: c["wind_speed_10m"],
    code: c["weather_code"],
    tempUnit: typeof u["temperature_2m"] === "string" ? u["temperature_2m"] : unit === "fahrenheit" ? "°F" : "°C",
    humidityUnit: typeof u["relative_humidity_2m"] === "string" ? u["relative_humidity_2m"] : "%",
    windUnit: typeof u["wind_speed_10m"] === "string" ? u["wind_speed_10m"] : "km/h",
  };
}
