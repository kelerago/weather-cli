import { describe, expect, test } from "bun:test";
import { spyOn } from "bun:test";
import { join } from "node:path";
import { setDefaultCity } from "../../src/actions/setDefaultCity.ts";
import { readData } from "../../src/storage/dataFile.ts";
import { captureConsole } from "../helpers/console.ts";
import { dataWith, ottawa, valencia } from "../helpers/fixtures.ts";
import { withTempDir } from "../helpers/tempDir.ts";

describe("setDefaultCity", () => {
  test("avisa si no hay ciudades guardadas", async () => {
    await withTempDir("weather-actions", async (dir) => {
      const file = join(dir, "data.json");
      const capture = captureConsole();
      await setDefaultCity(dataWith([]), file);
      expect(capture.errors).toContain("No hay ciudades guardadas.");
      capture.restore();
    });
  });

  test("establece la ciudad elegida como por defecto", async () => {
    await withTempDir("weather-actions", async (dir) => {
      const file = join(dir, "data.json");
      const initial = dataWith([ottawa, valencia]);
      const prompt = spyOn(globalThis, "prompt").mockReturnValueOnce("2").mockReturnValue(null);
      const capture = captureConsole();
      await setDefaultCity(initial, file);
      expect(initial.defaultCityId).toBe(valencia.id);
      expect(capture.lines).toContain("Ciudad por defecto: Valencia, Comunidad Valenciana, España.");
      expect(await readData(file)).toEqual(initial);
      prompt.mockRestore();
      capture.restore();
    });
  });

  test("no cambia nada si se cancela", async () => {
    await withTempDir("weather-actions", async (dir) => {
      const file = join(dir, "data.json");
      const initial = dataWith([ottawa], ottawa.id);
      const prompt = spyOn(globalThis, "prompt").mockReturnValue(null);
      await setDefaultCity(initial, file);
      expect(initial.defaultCityId).toBe(ottawa.id);
      prompt.mockRestore();
    });
  });
});
