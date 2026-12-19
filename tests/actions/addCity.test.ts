import { describe, expect, test } from "bun:test";
import { spyOn } from "bun:test";
import { join } from "node:path";
import { addCity } from "../../src/actions/addCity.ts";
import { readData } from "../../src/storage/dataFile.ts";
import { captureConsole, captureFetch } from "../helpers/console.ts";
import {
  dataWith,
  emptyData,
  jsonResponse,
  loadFixture,
  ottawa,
  valencia,
} from "../helpers/fixtures.ts";
import { withTempDir } from "../helpers/tempDir.ts";

describe("addCity", () => {
  test("agrega la primera ciudad y la marca por defecto", async () => {
    await withTempDir("weather-actions", async (dir) => {
      const file = join(dir, "data.json");
      const prompt = spyOn(globalThis, "prompt")
        .mockReturnValueOnce("Ottawa")
        .mockReturnValueOnce("1")
        .mockReturnValue(null);
      const geocoding = await loadFixture("geocoding.json");
      const fetch = captureFetch(() => jsonResponse(geocoding));
      const capture = captureConsole();
      const data = emptyData();
      await addCity(data, file);
      expect(fetch.urls[0]).toContain("name=Ottawa");
      expect(data.cities).toHaveLength(1);
      expect(data.cities[0]?.id).toBe(6094817);
      expect(data.defaultCityId).toBe(6094817);
      expect(capture.lines.join("\n")).toContain(
        "Ciudad agregada: Ottawa, Ontario, Canadá (ciudad por defecto).",
      );
      expect(await readData(file)).toEqual(data);
      prompt.mockRestore();
      fetch.restore();
      capture.restore();
    });
  });

  test("guarda la segunda ciudad sin cambiar la por defecto", async () => {
    await withTempDir("weather-actions", async (dir) => {
      const file = join(dir, "data.json");
      const prompt = spyOn(globalThis, "prompt").mockReturnValueOnce("Valencia").mockReturnValue(null);
      const fetch = captureFetch(() =>
        jsonResponse({
          results: [
            {
              id: valencia.id,
              name: "Valencia",
              latitude: valencia.latitude,
              longitude: valencia.longitude,
              country: "España",
              admin1: valencia.admin1,
            },
          ],
        }),
      );
      const capture = captureConsole();
      const data = dataWith([ottawa], ottawa.id);
      await addCity(data, file);
      expect(data.cities).toHaveLength(2);
      expect(data.defaultCityId).toBe(ottawa.id);
      expect(capture.lines.join("\n")).toContain(
        "Ciudad agregada: Valencia, Comunidad Valenciana, España.",
      );
      expect(await readData(file)).toEqual(data);
      prompt.mockRestore();
      fetch.restore();
      capture.restore();
    });
  });

  test("lanza un error si no se ingresó ciudad", async () => {
    await withTempDir("weather-actions", async (dir) => {
      const file = join(dir, "data.json");
      const prompt = spyOn(globalThis, "prompt").mockReturnValue("");
      const fetch = captureFetch(() => jsonResponse({}));
      await expect(addCity(emptyData(), file)).rejects.toThrow("No se ingresó ninguna ciudad.");
      expect(fetch.urls).toEqual([]);
      prompt.mockRestore();
      fetch.restore();
    });
  });

  test("lanza un error si no hay coincidencias", async () => {
    await withTempDir("weather-actions", async (dir) => {
      const file = join(dir, "data.json");
      const prompt = spyOn(globalThis, "prompt").mockReturnValueOnce("Xyz").mockReturnValue(null);
      const fetch = captureFetch(() => jsonResponse({}));
      await expect(addCity(emptyData(), file)).rejects.toThrow("No se encontró la ciudad «Xyz».");
      prompt.mockRestore();
      fetch.restore();
    });
  });

  test("lanza un error si la ciudad ya está guardada", async () => {
    await withTempDir("weather-actions", async (dir) => {
      const file = join(dir, "data.json");
      const prompt = spyOn(globalThis, "prompt").mockReturnValueOnce("Ottawa").mockReturnValue(null);
      const fetch = captureFetch(() =>
        jsonResponse({
          results: [{ id: ottawa.id, name: "Ottawa", latitude: 45.4, longitude: -75.6, country: "Canadá" }],
        }),
      );
      await expect(addCity(dataWith([ottawa], ottawa.id), file)).rejects.toThrow(
        "«Ottawa» ya está en la lista.",
      );
      prompt.mockRestore();
      fetch.restore();
    });
  });
});
