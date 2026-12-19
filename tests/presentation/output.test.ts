import { afterEach, describe, expect, test } from "bun:test";
import {
  showCityList,
  showCurrentWeather,
  showDailyForecast,
  showError,
  showInfo,
} from "../../src/presentation/output.ts";
import { captureConsole } from "../helpers/console.ts";
import { ottawa, valencia } from "../helpers/fixtures.ts";

afterEach(() => {
  captureConsole().restore();
});

describe("showInfo y showError", () => {
  test("showInfo escribe en la salida estándar", () => {
    const capture = captureConsole();
    showInfo("Ciudad agregada.");
    expect(capture.lines).toEqual(["Ciudad agregada."]);
    capture.restore();
  });

  test("showError escribe en la salida de error", () => {
    const capture = captureConsole();
    showError("Opción inválida.");
    expect(capture.lines).toEqual([]);
    expect(capture.errors).toEqual(["Opción inválida."]);
    capture.restore();
  });
});

describe("showCityList", () => {
  test("numera las ciudades", () => {
    const capture = captureConsole();
    showCityList([ottawa, valencia]);
    expect(capture.lines).toEqual([
      "  1. Ottawa, Ontario, Canadá",
      "  2. Valencia, Comunidad Valenciana, España",
    ]);
    capture.restore();
  });

  test("marca la ciudad por defecto", () => {
    const capture = captureConsole();
    showCityList([ottawa, valencia], ottawa.id);
    expect(capture.lines[0]).toBe("  1. Ottawa, Ontario, Canadá (por defecto)");
    expect(capture.lines[1]).toBe("  2. Valencia, Comunidad Valenciana, España");
    capture.restore();
  });

  test("no marca nada sin ciudad por defecto", () => {
    const capture = captureConsole();
    showCityList([ottawa], null);
    expect(capture.lines[0]).toBe("  1. Ottawa, Ontario, Canadá");
    capture.restore();
  });
});

describe("showCurrentWeather", () => {
  const weather = {
    temperature: 0.4,
    apparentTemperature: -2.1,
    humidity: 95,
    windSpeed: 2.1,
    code: 73,
    tempUnit: "°C",
    humidityUnit: "%",
    windUnit: "km/h",
  };

  test("dibuja la caja con todas las filas del mismo ancho", () => {
    const capture = captureConsole();
    showCurrentWeather(ottawa, weather);
    const rows = capture.lines.filter((line) => line.startsWith("│"));
    expect(rows).toHaveLength(6);
    expect(new Set(rows.map((row) => row.length))).toEqual(new Set([42]));
    const output = capture.lines.join("\n");
    expect(output).toContain("Ottawa, Ontario, Canadá");
    expect(output).toContain("Estado:      Nevada moderada");
    expect(output).toContain("Temperatura: 0.4 °C");
    expect(output).toContain("Sensación:   -2.1 °C");
    expect(output).toContain("Humedad:     95 %");
    expect(output).toContain("Viento:      2.1 km/h");
    capture.restore();
  });

  test("recorta los textos demasiado largos sin perder el ancho", () => {
    const capture = captureConsole();
    showCurrentWeather(
      { ...ottawa, name: "Ciudad con un nombre demasiado largo", admin1: "Región muy larga" },
      weather,
    );
    const rows = capture.lines.filter((line) => line.startsWith("│"));
    expect(new Set(rows.map((row) => row.length))).toEqual(new Set([42]));
    expect(capture.lines.join("\n")).toContain("…");
    capture.restore();
  });
});

describe("showDailyForecast", () => {
  const forecast = {
    days: Array.from({ length: 7 }, (_, index) => ({
      date: `2026-12-${19 + index}`,
      code: 3,
      maxTemperature: -3.3,
      minTemperature: -5.4,
      precipitationProbability: 0,
      maxWindSpeed: 15.5,
    })),
    tempUnit: "°C",
    windUnit: "km/h",
  };

  test("dibuja la tabla con encabezado y siete filas", () => {
    const capture = captureConsole();
    showDailyForecast(ottawa, forecast);
    const output = capture.lines.join("\n");
    expect(output).toContain("Pronóstico de 7 días: Ottawa, Ontario, Canadá");
    expect(output).toContain("│ Día");
    expect(output).toContain("Sáb, 19 dic");
    expect(output).toContain("Vie, 25 dic");
    const rows = capture.lines.filter((line) => line.startsWith("│"));
    expect(rows).toHaveLength(9);
    expect(new Set(rows.map((row) => row.length))).toEqual(new Set([rows[0]?.length ?? 0]));
    capture.restore();
  });

  test("recorta el estado a veinticuatro caracteres", () => {
    const capture = captureConsole();
    showDailyForecast(ottawa, {
      days: [{ date: "2026-12-19", code: 99, maxTemperature: 20, minTemperature: 10, precipitationProbability: 10, maxWindSpeed: 5 }],
      tempUnit: "°C",
      windUnit: "km/h",
    });
    const output = capture.lines.join("\n");
    expect(output).toContain("Tormenta eléctrica con …");
    expect(output).not.toContain("Tormenta eléctrica con granizo intenso");
    const rows = capture.lines.filter((line) => line.startsWith("│"));
    expect(new Set(rows.map((row) => row.length))).toEqual(new Set([rows[0]?.length ?? 0]));
    capture.restore();
  });
});
