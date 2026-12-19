import { describe, expect, test } from "bun:test";
import { spyOn } from "bun:test";
import { searchCities } from "../../src/api/geocoding.ts";
import { captureFetch } from "../helpers/console.ts";
import { jsonResponse, loadFixture } from "../helpers/fixtures.ts";

describe("searchCities", () => {
  test("pide los parámetros correctos al geocoding", async () => {
    const fetch = captureFetch(() => jsonResponse({ results: [] }));
    await searchCities("Ottawa");
    const url = fetch.urls[0] ?? "";
    expect(url.startsWith("https://geocoding-api.open-meteo.com/v1/search?")).toBe(true);
    expect(url).toContain("name=Ottawa");
    expect(url).toContain("count=5");
    expect(url).toContain("language=es");
    expect(url).toContain("format=json");
    fetch.restore();
  });

  test("devuelve y depura las coincidencias", async () => {
    const geocoding = await loadFixture("geocoding.json");
    const fetch = captureFetch(() => jsonResponse(geocoding));
    const results = await searchCities("Ottawa");
    expect(results).toHaveLength(2);
    expect(results[0]?.name).toBe("Ottawa");
    expect(results[0]?.country).toBe("Canadá");
    expect(results[0]?.admin1).toBe("Ontario");
    fetch.restore();
  });

  test("devuelve una lista vacía sin coincidencias", async () => {
    const fetch = captureFetch(() => jsonResponse({ generationtime_ms: 0.1 }));
    expect(await searchCities("Xyz")).toEqual([]);
    fetch.restore();
  });

  test("devuelve una lista vacía con una respuesta rara", async () => {
    const fetch = captureFetch(() => jsonResponse(null));
    expect(await searchCities("Ottawa")).toEqual([]);
    fetch.restore();
  });

  test("propaga los errores de conexión", async () => {
    const spy = spyOn(globalThis, "fetch").mockRejectedValue(new TypeError("fallo"));
    await expect(searchCities("Ottawa")).rejects.toThrow("No se pudo conectar con Open-Meteo.");
    spy.mockRestore();
  });
});
