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

export interface ForecastDay {
  date: string;
  code: number;
  maxTemperature: number;
  minTemperature: number;
  precipitationProbability: number;
  maxWindSpeed: number;
}

export interface DailyForecast {
  days: ForecastDay[];
  tempUnit: string;
  windUnit: string;
}

const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";
const TIMEOUT_MS = 10_000;
const UNEXPECTED_RESPONSE = "Open-Meteo devolvió una respuesta inesperada.";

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
  const params = forecastParams(city, unit);
  params.set(
    "current",
    "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m",
  );
  return parseForecast(await fetchJson(`${FORECAST_URL}?${params.toString()}`), unit);
}

export async function getDailyForecast(city: City, unit: Unit): Promise<DailyForecast> {
  const params = forecastParams(city, unit);
  params.set(
    "daily",
    "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max",
  );
  params.set("forecast_days", "7");
  return parseDailyForecast(await fetchJson(`${FORECAST_URL}?${params.toString()}`), unit);
}

function forecastParams(city: City, unit: Unit): URLSearchParams {
  const params = new URLSearchParams({
    latitude: String(city.latitude),
    longitude: String(city.longitude),
    timezone: "auto",
  });
  if (unit === "fahrenheit") params.set("temperature_unit", "fahrenheit");
  return params;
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
    throw new Error(UNEXPECTED_RESPONSE);
  }
  const body = raw as Record<string, unknown>;
  const current = body["current"];
  const units = body["current_units"];
  if (typeof current !== "object" || current === null) {
    throw new Error(UNEXPECTED_RESPONSE);
  }
  const c = current as Record<string, unknown>;
  if (
    typeof c["temperature_2m"] !== "number" ||
    typeof c["relative_humidity_2m"] !== "number" ||
    typeof c["apparent_temperature"] !== "number" ||
    typeof c["weather_code"] !== "number" ||
    typeof c["wind_speed_10m"] !== "number"
  ) {
    throw new Error(UNEXPECTED_RESPONSE);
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

function parseDailyForecast(raw: unknown, unit: Unit): DailyForecast {
  if (typeof raw !== "object" || raw === null) {
    throw new Error(UNEXPECTED_RESPONSE);
  }
  const body = raw as Record<string, unknown>;
  const daily = body["daily"];
  const units = body["daily_units"];
  if (typeof daily !== "object" || daily === null) {
    throw new Error(UNEXPECTED_RESPONSE);
  }
  const d = daily as Record<string, unknown>;
  const times = asArray(d["time"]);
  const codes = asArray(d["weather_code"]);
  const maxTemps = asArray(d["temperature_2m_max"]);
  const minTemps = asArray(d["temperature_2m_min"]);
  const rainProbabilities = asArray(d["precipitation_probability_max"]);
  const windSpeeds = asArray(d["wind_speed_10m_max"]);
  const count = Math.min(
    times.length,
    codes.length,
    maxTemps.length,
    minTemps.length,
    rainProbabilities.length,
    windSpeeds.length,
  );
  const days: ForecastDay[] = [];
  for (let index = 0; index < count; index++) {
    const date = times[index];
    const code = codes[index];
    const maxTemperature = maxTemps[index];
    const minTemperature = minTemps[index];
    const precipitationProbability = rainProbabilities[index];
    const maxWindSpeed = windSpeeds[index];
    if (
      typeof date !== "string" ||
      typeof code !== "number" ||
      typeof maxTemperature !== "number" ||
      typeof minTemperature !== "number" ||
      typeof precipitationProbability !== "number" ||
      typeof maxWindSpeed !== "number"
    ) {
      continue;
    }
    days.push({ date, code, maxTemperature, minTemperature, precipitationProbability, maxWindSpeed });
  }
  if (days.length === 0) {
    throw new Error(UNEXPECTED_RESPONSE);
  }
  const u = typeof units === "object" && units !== null ? (units as Record<string, unknown>) : {};
  return {
    days,
    tempUnit:
      typeof u["temperature_2m_max"] === "string" ? u["temperature_2m_max"] : unit === "fahrenheit" ? "°F" : "°C",
    windUnit: typeof u["wind_speed_10m_max"] === "string" ? u["wind_speed_10m_max"] : "km/h",
  };
}

function asArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}
