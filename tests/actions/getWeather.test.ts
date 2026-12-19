import { describe, expect, test } from "bun:test";
import { showAllCitiesWeather, showDefaultCityWeather } from "../../src/actions/getWeather.ts";
import { captureConsole, captureFetch } from "../helpers/console.ts";
import { dataWith, jsonResponse, loadFixture, ottawa, valencia } from "../helpers/fixtures.ts";

describe("showDefaultCityWeather", () => {
  test("avisa si no hay ciudad por defecto y no consulta la API", async () => {
    const capture = captureConsole();
    const fetch = captureFetch(() => jsonResponse({}));
    await showDefaultCityWeather(dataWith([]));
    expect(capture.errors).toContain("No hay ciudad por defecto. Agrega una con la opción 3.");
    expect(fetch.urls).toEqual([]);
    capture.restore();
    fetch.restore();
  });

  test("muestra el clima de la ciudad por defecto", async () => {
    const capture = captureConsole();
    const forecast = await loadFixture("forecast.json");
    const fetch = captureFetch(() => jsonResponse(forecast));
    await showDefaultCityWeather(dataWith([ottawa], ottawa.id));
    expect(fetch.urls[0]).toContain("latitude=45.41117");
    const output = capture.lines.join("\n");
    expect(output).toContain("Temperatura: 0.4 °C");
    expect(output).toContain("Estado:      Nevada moderada");
    capture.restore();
    fetch.restore();
  });

  test("muestra el error de la API en rojo", async () => {
    const capture = captureConsole();
    const fetch = captureFetch(() => jsonResponse({}, 500));
    await showDefaultCityWeather(dataWith([ottawa], ottawa.id));
    expect(capture.errors[0]).toContain("HTTP 500");
    capture.restore();
    fetch.restore();
  });
});

describe("showAllCitiesWeather", () => {
  test("avisa si no hay ciudades guardadas", async () => {
    const capture = captureConsole();
    await showAllCitiesWeather(dataWith([]));
    expect(capture.errors).toContain("No hay ciudades guardadas.");
    capture.restore();
  });

  test("muestra el clima de todas y sigue tras un fallo", async () => {
    const capture = captureConsole();
    const forecast = await loadFixture("forecast.json");
    const fetch = captureFetch((url) =>
      url.includes("latitude=45.41117") ? jsonResponse({}, 500) : jsonResponse(forecast),
    );
    await showAllCitiesWeather(dataWith([ottawa, valencia]));
    expect(fetch.urls).toHaveLength(2);
    expect(capture.errors[0]).toContain("HTTP 500");
    expect(capture.lines.join("\n")).toContain("Valencia, Comunidad Valenciana, España");
    capture.restore();
    fetch.restore();
  });
});
