import { describe, expect, test } from "bun:test";
import { spyOn } from "bun:test";
import { fetchJson } from "../../src/api/http.ts";
import { captureFetch } from "../helpers/console.ts";
import { jsonResponse } from "../helpers/fixtures.ts";

describe("fetchJson", () => {
  test("devuelve el JSON de la respuesta", async () => {
    const fetch = captureFetch(() => jsonResponse({ a: 1 }));
    expect(await fetchJson("https://ejemplo.com")).toEqual({ a: 1 });
    expect(fetch.urls).toEqual(["https://ejemplo.com"]);
    fetch.restore();
  });

  test("lanza un error cuando la respuesta no es correcta", async () => {
    const fetch = captureFetch(() => jsonResponse({ error: true }, 500));
    await expect(fetchJson("https://ejemplo.com")).rejects.toThrow(
      "Open-Meteo respondió con error (HTTP 500).",
    );
    expect(fetch.responses[0]?.status).toBe(500);
    fetch.restore();
  });

  test("lanza un error de conexión si la petición falla", async () => {
    const spy = spyOn(globalThis, "fetch").mockRejectedValue(new TypeError("fallo de red"));
    await expect(fetchJson("https://ejemplo.com")).rejects.toThrow(
      "No se pudo conectar con Open-Meteo. Inténtalo de nuevo.",
    );
    spy.mockRestore();
  });

  test("lanza un error propio cuando se agota el tiempo", async () => {
    const timeout = new Error("timeout");
    timeout.name = "TimeoutError";
    const spy = spyOn(globalThis, "fetch").mockRejectedValue(timeout);
    await expect(fetchJson("https://ejemplo.com")).rejects.toThrow(
      "La consulta a Open-Meteo tardó demasiado. Inténtalo de nuevo.",
    );
    spy.mockRestore();
  });
});
