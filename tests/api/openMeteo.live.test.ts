import { expect, test } from "bun:test";
import { searchCities } from "../../src/api/geocoding.ts";
import { getWeather } from "../../src/api/weather.ts";

async function ping(): Promise<boolean> {
  try {
    const response = await fetch(
      "https://geocoding-api.open-meteo.com/v1/search?name=Ottawa&count=1&format=json",
      { signal: AbortSignal.timeout(5_000) },
    );
    return response.ok;
  } catch {
    return false;
  }
}

const online = await ping();

test.skipIf(!online)(
  "Open-Meteo responde con datos reales",
  async () => {
    const results = await searchCities("Ottawa");
    expect(results.length).toBeGreaterThan(0);
    const city = results[0];
    if (!city) throw new Error("Open-Meteo no devolvió resultados.");
    expect(typeof city.latitude).toBe("number");
    expect(typeof city.longitude).toBe("number");
    const weather = await getWeather(city, "celsius");
    expect(typeof weather.temperature).toBe("number");
    expect(weather.tempUnit).toBe("°C");
  },
  20_000,
);
