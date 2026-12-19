import type { Unit } from "../types/AppData.ts";
import type { City } from "../types/City.ts";
import type { DailyForecast, ForecastDay, Weather } from "../types/Weather.ts";
import { FORECAST_DAYS, FORECAST_URL, UNEXPECTED_RESPONSE } from "../utils/constants.ts";
import { fetchJson } from "./http.ts";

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
  params.set("forecast_days", String(FORECAST_DAYS));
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
