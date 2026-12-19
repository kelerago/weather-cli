import { describe, expect, test } from "bun:test";
import type { City } from "../../src/types/City.ts";
import { describeCity, describeWeather, formatDay, unitLabel } from "../../src/utils/format.ts";

const city: City = {
  id: 1,
  name: "Ottawa",
  admin1: "Ontario",
  country: "Canadá",
  latitude: 45.41117,
  longitude: -75.69812,
};

describe("describeCity", () => {
  test("incluye región y país", () => {
    expect(describeCity(city)).toBe("Ottawa, Ontario, Canadá");
  });

  test("omite la región cuando no hay", () => {
    const { admin1, ...sinRegion } = city;
    expect(describeCity(sinRegion)).toBe("Ottawa, Canadá");
  });
});

describe("describeWeather", () => {
  test("traduce los códigos WMO", () => {
    expect(describeWeather(0)).toBe("Despejado");
    expect(describeWeather(73)).toBe("Nevada moderada");
    expect(describeWeather(99)).toBe("Tormenta eléctrica con granizo intenso");
  });

  test("avisa con códigos desconocidos", () => {
    expect(describeWeather(9999)).toBe("Código desconocido (9999)");
  });
});

describe("unitLabel", () => {
  test("devuelve la unidad legible", () => {
    expect(unitLabel("celsius")).toBe("°C");
    expect(unitLabel("fahrenheit")).toBe("°F");
  });
});

describe("formatDay", () => {
  test("formatea la fecha en español", () => {
    expect(formatDay("2026-12-19")).toBe("Sáb, 19 dic");
    expect(formatDay("2026-12-25")).toBe("Vie, 25 dic");
  });

  test("devuelve el texto original si no es una fecha", () => {
    expect(formatDay("no-es-fecha")).toBe("no-es-fecha");
  });
});
