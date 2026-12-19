import { describe, expect, test } from "bun:test";
import { spyOn } from "bun:test";
import { showSevenDayForecast } from "../../src/actions/getForecast.ts";
import { captureConsole, captureFetch } from "../helpers/console.ts";
import { dataWith, jsonResponse, loadFixture, ottawa, valencia } from "../helpers/fixtures.ts";

describe("showSevenDayForecast", () => {
  test("avisa si no hay ciudades guardadas", async () => {
    const capture = captureConsole();
    const fetch = captureFetch(() => jsonResponse({}));
    await showSevenDayForecast(dataWith([]));
    expect(capture.errors).toContain("No hay ciudades guardadas.");
    expect(fetch.urls).toEqual([]);
    capture.restore();
    fetch.restore();
  });

  test("muestra el pronóstico de la única ciudad sin preguntar", async () => {
    const capture = captureConsole();
    const forecast = await loadFixture("forecast.json");
    const fetch = captureFetch(() => jsonResponse(forecast));
    await showSevenDayForecast(dataWith([ottawa]));
    expect(fetch.urls[0]).toContain("forecast_days=7");
    expect(capture.lines.join("\n")).toContain("Pronóstico de 7 días: Ottawa, Ontario, Canadá");
    capture.restore();
    fetch.restore();
  });

  test("pide la ciudad cuando hay varias", async () => {
    const prompt = spyOn(globalThis, "prompt").mockReturnValue("2");
    const capture = captureConsole();
    const forecast = await loadFixture("forecast.json");
    const fetch = captureFetch(() => jsonResponse(forecast));
    await showSevenDayForecast(dataWith([ottawa, valencia]));
    expect(fetch.urls[0]).toContain("latitude=39.47391");
    expect(capture.lines.join("\n")).toContain("Pronóstico de 7 días: Valencia");
    prompt.mockRestore();
    capture.restore();
    fetch.restore();
  });

  test("vuelve al menú si se cancela la selección", async () => {
    const prompt = spyOn(globalThis, "prompt").mockReturnValue(null);
    const fetch = captureFetch(() => jsonResponse({}));
    await showSevenDayForecast(dataWith([ottawa, valencia]));
    expect(fetch.urls).toEqual([]);
    prompt.mockRestore();
    fetch.restore();
  });
});
