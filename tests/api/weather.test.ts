import { describe, expect, test } from "bun:test";
import { getDailyForecast, getWeather } from "../../src/api/weather.ts";
import { captureFetch } from "../helpers/console.ts";
import { jsonResponse, loadFixture, ottawa } from "../helpers/fixtures.ts";

async function loadForecast(): Promise<unknown> {
  return await loadFixture("forecast.json");
}

describe("getWeather", () => {
  test("pide el clima actual con los parámetros correctos", async () => {
    const forecast = await loadForecast();
    const fetch = captureFetch(() => jsonResponse(forecast));
    await getWeather(ottawa, "celsius");
    const url = fetch.urls[0] ?? "";
    expect(url.startsWith("https://api.open-meteo.com/v1/forecast?")).toBe(true);
    expect(url).toContain("latitude=45.41117");
    expect(url).toContain("longitude=-75.69812");
    expect(url).toContain("current=temperature_2m");
    expect(url).toContain("timezone=auto");
    expect(url).not.toContain("temperature_unit");
    fetch.restore();
  });

  test("pide fahrenheit cuando la unidad lo pide", async () => {
    const forecast = await loadForecast();
    const fetch = captureFetch(() => jsonResponse(forecast));
    await getWeather(ottawa, "fahrenheit");
    expect(fetch.urls[0]).toContain("temperature_unit=fahrenheit");
    fetch.restore();
  });

  test("analiza la respuesta con sus unidades", async () => {
    const forecast = await loadForecast();
    const fetch = captureFetch(() => jsonResponse(forecast));
    const weather = await getWeather(ottawa, "celsius");
    expect(weather.temperature).toBe(0.4);
    expect(weather.apparentTemperature).toBe(-2.1);
    expect(weather.humidity).toBe(95);
    expect(weather.code).toBe(73);
    expect(weather.windSpeed).toBe(2.1);
    expect(weather.tempUnit).toBe("°C");
    expect(weather.humidityUnit).toBe("%");
    expect(weather.windUnit).toBe("km/h");
    fetch.restore();
  });

  test("lanza un error con una respuesta inesperada", async () => {
    const fetch = captureFetch(() => jsonResponse({}));
    await expect(getWeather(ottawa, "celsius")).rejects.toThrow(
      "Open-Meteo devolvió una respuesta inesperada.",
    );
    fetch.restore();
  });
});

describe("getDailyForecast", () => {
  test("pide el pronóstico diario de siete días", async () => {
    const forecast = await loadForecast();
    const fetch = captureFetch(() => jsonResponse(forecast));
    await getDailyForecast(ottawa, "celsius");
    const url = fetch.urls[0] ?? "";
    expect(url).toContain("daily=weather_code");
    expect(url).toContain("forecast_days=7");
    expect(url).toContain("timezone=auto");
    fetch.restore();
  });

  test("analiza los siete días", async () => {
    const raw = await loadForecast();
    const fetch = captureFetch(() => jsonResponse(raw));
    const forecast = await getDailyForecast(ottawa, "celsius");
    expect(forecast.days).toHaveLength(7);
    expect(forecast.days[0]).toEqual({
      date: "2026-12-19",
      code: 3,
      maxTemperature: -3.3,
      minTemperature: -5.4,
      precipitationProbability: 0,
      maxWindSpeed: 15.5,
    });
    expect(forecast.tempUnit).toBe("°C");
    expect(forecast.windUnit).toBe("km/h");
    fetch.restore();
  });

  test("salta los días con datos no numéricos", async () => {
    const raw = (await loadForecast()) as Record<string, unknown>;
    const daily = raw["daily"] as Record<string, unknown>;
    daily["weather_code"] = [3, "x", 73, 3, 71, 71, 3];
    const fetch = captureFetch(() => jsonResponse(raw));
    const forecast = await getDailyForecast(ottawa, "celsius");
    expect(forecast.days).toHaveLength(6);
    expect(forecast.days[0]?.date).toBe("2026-12-19");
    expect(forecast.days[1]?.date).toBe("2026-12-21");
    fetch.restore();
  });

  test("lanza un error si no queda ningún día válido", async () => {
    const raw = (await loadForecast()) as Record<string, unknown>;
    delete raw["daily"];
    const fetch = captureFetch(() => jsonResponse(raw));
    await expect(getDailyForecast(ottawa, "celsius")).rejects.toThrow(
      "Open-Meteo devolvió una respuesta inesperada.",
    );
    fetch.restore();
  });
});
